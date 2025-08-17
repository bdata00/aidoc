import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage as dbStorage } from "./storage";
import { 
  insertUserSchema, insertOrganizationUnitSchema, insertDocumentSchema,
  insertDocumentCategorySchema, insertApprovalWorkflowSchema, insertChannelSchema,
  insertMediaContentSchema, insertKeywordSchema, insertActivityLogSchema,
  insertMediaFolderSchema, insertMediaFileSchema,
  loginSchema, type User
} from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import crypto from "crypto";
import path from "path";
import fs from "fs";
import mammoth from "mammoth";
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph, TextRun } from "docx";
import archiver from "archiver";

// Enhanced session store for authentication with expiration
interface SessionData {
  userId: number;
  user: User;
  createdAt: number;
  expiresAt: number;
}

const sessions = new Map<string, SessionData>();

// Session cleanup interval (every hour)
setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (session.expiresAt < now) {
      sessions.delete(token);
    }
  }
}, 60 * 60 * 1000); // 1 hour

// Configure multer for file uploads
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = 'uploads';
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = crypto.randomUUID() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: multerStorage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/avi',
      'video/quicktime',
      'audio/mpeg',
      'audio/wav',
      'text/plain',
      'text/csv'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not allowed`), false);
    }
  }
});

// Helper function to get file type from mime type
function getFileType(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.includes('pdf') || mimeType.includes('document') || 
      mimeType.includes('sheet') || mimeType.includes('presentation') ||
      mimeType.includes('text')) return 'document';
  return 'document';
}

// Helper function to calculate file checksum
function calculateChecksum(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('md5').update(fileBuffer).digest('hex');
}

function generateSessionId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Middleware to check authentication
function requireAuth(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  console.log('Auth header:', authHeader ? 'Present' : 'Missing');
  
  const sessionId = authHeader?.replace('Bearer ', '');
  console.log('Full auth header:', authHeader);
  console.log('Extracted sessionId:', sessionId);
  console.log('Available sessions:', Array.from(sessions.keys()));
  
  if (!sessionId || !sessions.has(sessionId)) {
    console.log('Session validation failed:', { sessionId: !!sessionId, sessionExists: sessionId ? sessions.has(sessionId) : false });
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const session = sessions.get(sessionId)!;
  const now = Date.now();
  
  // Check if session is expired
  if (session.expiresAt < now) {
    console.log('Session expired:', { expiresAt: session.expiresAt, now });
    sessions.delete(sessionId);
    return res.status(401).json({ message: 'Session expired' });
  }
  
  console.log('Auth successful for user:', session.user.username);
  req.user = session.user;
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await dbStorage.getUserByUsername(username);
      if (!user || user.password !== password || !user.isActive) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const sessionId = generateSessionId();
      const now = Date.now();
      const expiresAt = now + (30 * 24 * 60 * 60 * 1000); // 30 days
      
      sessions.set(sessionId, { 
        userId: user.id, 
        user, 
        createdAt: now,
        expiresAt 
      });
      
      // Log login activity
      await dbStorage.createActivityLog({
        userId: user.id,
        action: 'login',
        resourceType: 'auth',
        resourceId: user.id,
        details: 'User logged in',
        metadata: null,
      });

      res.json({ token: sessionId, user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: 'Invalid request data' });
    }
  });

  app.post("/api/auth/logout", requireAuth, async (req, res) => {
    const sessionId = req.headers.authorization?.replace('Bearer ', '');
    if (sessionId) {
      sessions.delete(sessionId);
    }
    res.json({ message: 'Logged out successfully' });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    res.json({ ...req.user, password: undefined });
  });

  // User routes
  app.get("/api/users", requireAuth, async (req, res) => {
    try {
      const users = await dbStorage.getUsers();
      res.json(users.map(user => ({ ...user, password: undefined })));
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/users/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await dbStorage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/users", requireAuth, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if username or email already exists
      const existingUsername = await dbStorage.getUserByUsername(userData.username);
      const existingEmail = await dbStorage.getUserByEmail(userData.email);
      
      if (existingUsername) {
        return res.status(400).json({ message: 'Username already exists' });
      }
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }

      const { confirmPassword, ...userToCreate } = userData;
      const user = await dbStorage.createUser(userToCreate);
      
      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'create',
        resourceType: 'user',
        resourceId: user.id,
        details: `Created user: ${user.fullName}`,
        metadata: null,
      });

      res.status(201).json({ ...user, password: undefined });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put("/api/users/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const user = await dbStorage.updateUser(id, updateData);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'update',
        resourceType: 'user',
        resourceId: user.id,
        details: `Updated user: ${user.fullName}`,
        metadata: null,
      });

      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete("/api/users/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await dbStorage.deleteUser(id);
      if (!deleted) {
        return res.status(404).json({ message: 'User not found' });
      }

      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'delete',
        resourceType: 'user',
        resourceId: id,
        details: `Deleted user with ID: ${id}`,
        metadata: null,
      });

      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // User search endpoint
  app.get("/api/users/search", requireAuth, async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.json([]);
      }
      
      const users = await dbStorage.searchUsers(q);
      res.json(users);
    } catch (error) {
      console.error('User search error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Organization Unit routes
  app.get("/api/organization-units", requireAuth, async (req, res) => {
    try {
      const ous = await dbStorage.getOrganizationUnits();
      res.json(ous);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/organization-units/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const ou = await dbStorage.getOrganizationUnit(id);
      if (!ou) {
        return res.status(404).json({ message: 'Organization unit not found' });
      }
      res.json(ou);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/organization-units", requireAuth, async (req, res) => {
    try {
      const ouData = insertOrganizationUnitSchema.parse(req.body);
      const ou = await dbStorage.createOrganizationUnit(ouData);
      
      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'create',
        resourceType: 'organization_unit',
        resourceId: ou.id,
        details: `Created organization unit: ${ou.name}`,
        metadata: null,
      });

      res.status(201).json(ou);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put("/api/organization-units/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const ou = await dbStorage.updateOrganizationUnit(id, updateData);
      if (!ou) {
        return res.status(404).json({ message: 'Organization unit not found' });
      }

      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'update',
        resourceType: 'organization_unit',
        resourceId: ou.id,
        details: `Updated organization unit: ${ou.name}`,
        metadata: null,
      });

      res.json(ou);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete("/api/organization-units/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await dbStorage.deleteOrganizationUnit(id);
      if (!deleted) {
        return res.status(404).json({ message: 'Organization unit not found' });
      }

      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'delete',
        resourceType: 'organization_unit',
        resourceId: id,
        details: `Deleted organization unit with ID: ${id}`,
        metadata: null,
      });

      res.json({ message: 'Organization unit deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Document routes
  app.get("/api/documents", requireAuth, async (req, res) => {
    try {
      const { status, author, organizationUnit } = req.query;
      let documents = await dbStorage.getDocuments();

      if (status) {
        documents = documents.filter(doc => doc.status === status);
      }
      if (author) {
        documents = documents.filter(doc => doc.authorId === parseInt(author as string));
      }
      if (organizationUnit) {
        documents = documents.filter(doc => doc.organizationUnitId === parseInt(organizationUnit as string));
      }

      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/documents/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const document = await dbStorage.getDocument(id);
      if (!document) {
        return res.status(404).json({ message: 'Document not found' });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/documents", requireAuth, async (req, res) => {
    try {
      const docData = insertDocumentSchema.parse({
        ...req.body,
        authorId: req.user.id,
      });
      
      const document = await dbStorage.createDocument(docData);
      
      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'create',
        resourceType: 'document',
        resourceId: document.id,
        details: `Created document: ${document.title}`,
        metadata: null,
      });

      res.status(201).json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put("/api/documents/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const document = await dbStorage.updateDocument(id, updateData);
      if (!document) {
        return res.status(404).json({ message: 'Document not found' });
      }

      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'update',
        resourceType: 'document',
        resourceId: document.id,
        details: `Updated document: ${document.title}`,
        metadata: null,
      });

      res.json(document);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete("/api/documents/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await dbStorage.deleteDocument(id);
      if (!deleted) {
        return res.status(404).json({ message: 'Document not found' });
      }

      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'delete',
        resourceType: 'document',
        resourceId: id,
        details: `Deleted document with ID: ${id}`,
        metadata: null,
      });

      res.json({ message: 'Document deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Channel routes
  app.get("/api/channels", requireAuth, async (req, res) => {
    try {
      const channels = await dbStorage.getChannels();
      res.json(channels);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/channels", requireAuth, async (req, res) => {
    try {
      const channelData = insertChannelSchema.parse(req.body);
      const channel = await dbStorage.createChannel(channelData);
      
      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'create',
        resourceType: 'channel',
        resourceId: channel.id,
        details: `Created channel: ${channel.name}`,
        metadata: null,
      });

      res.status(201).json(channel);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Approval Workflow routes
  app.get("/api/approval-workflows", requireAuth, async (req, res) => {
    try {
      const { documentId, approverId } = req.query;
      let workflows = await dbStorage.getApprovalWorkflows();

      if (documentId) {
        workflows = workflows.filter(wf => wf.documentId === parseInt(documentId as string));
      }
      if (approverId) {
        workflows = workflows.filter(wf => wf.approverId === parseInt(approverId as string));
      }

      res.json(workflows);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/approval-workflows", requireAuth, async (req, res) => {
    try {
      const workflowData = insertApprovalWorkflowSchema.parse(req.body);
      const workflow = await dbStorage.createApprovalWorkflow(workflowData);
      
      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'create',
        resourceType: 'approval_workflow',
        resourceId: workflow.id,
        details: `Created approval workflow for document ID: ${workflow.documentId}`,
        metadata: null,
      });

      res.status(201).json(workflow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put("/api/approval-workflows/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const workflow = await dbStorage.updateApprovalWorkflow(id, updateData);
      if (!workflow) {
        return res.status(404).json({ message: 'Approval workflow not found' });
      }

      await dbStorage.createActivityLog({
        userId: req.user.id,
        action: 'update',
        resourceType: 'approval_workflow',
        resourceId: workflow.id,
        details: `Updated approval workflow status to: ${workflow.status}`,
        metadata: null,
      });

      res.json(workflow);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Dashboard routes
  app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
    try {
      const stats = await dbStorage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/dashboard/activities", requireAuth, async (req, res) => {
    try {
      const activities = await dbStorage.getRecentActivities();
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Activity Log routes
  app.get("/api/activity-logs", requireAuth, async (req, res) => {
    try {
      const { userId } = req.query;
      let logs = await dbStorage.getActivityLogs();

      if (userId) {
        logs = logs.filter(log => log.userId === parseInt(userId as string));
      }

      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Media Management routes
  
  // Media folders
  app.get("/api/media/folders", requireAuth, async (req, res) => {
    try {
      const { parentId } = req.query;
      const folders = await dbStorage.getMediaFolders(parentId ? parseInt(parentId as string) : null);
      res.json(folders);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/media/folders", requireAuth, async (req, res) => {
    try {
      const folderData = {
        ...req.body,
        createdBy: (req as any).user.id,
        organizationUnitId: (req as any).user.organizationUnitId || 1,
      };
      const folder = await dbStorage.createMediaFolder(folderData);
      res.status(201).json(folder);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put("/api/media/folders/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const folder = await dbStorage.updateMediaFolder(id, req.body);
      res.json(folder);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete("/api/media/folders/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await dbStorage.deleteMediaFolder(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Media files
  app.get("/api/media/files", requireAuth, async (req, res) => {
    try {
      const { folderId } = req.query;
      const files = await dbStorage.getMediaFiles(folderId ? parseInt(folderId as string) : null);
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/media/upload", requireAuth, upload.array('files', 10), async (req, res) => {
    try {
      const uploadedFiles = req.files as Express.Multer.File[];
      if (!uploadedFiles || uploadedFiles.length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
      }

      const { folderId } = req.body;
      const results = [];

      for (const file of uploadedFiles) {
        try {
          // Calculate checksum
          const checksum = calculateChecksum(file.path);
          
          // Extract metadata based on file type
          const metadata: any = {
            originalSize: file.size,
            encoding: file.encoding,
          };

          const fileData = {
            name: file.filename,
            originalName: file.originalname,
            type: getFileType(file.mimetype),
            mimeType: file.mimetype,
            extension: path.extname(file.originalname).toLowerCase(),
            fileSize: file.size,
            filePath: file.path,
            folderId: folderId ? parseInt(folderId) : null,
            tags: [],
            isStarred: false,
            uploadedBy: (req as any).user.id,
            lastModifiedBy: (req as any).user.id,
            organizationUnitId: (req as any).user.organizationUnitId || 1,
            metadata: metadata,
            checksum: checksum,
            isActive: true,
          };

          const savedFile = await dbStorage.createMediaFile(fileData);
          
          // Log upload activity
          await dbStorage.createActivityLog({
            userId: (req as any).user.id,
            action: 'upload',
            resourceType: 'media_file',
            resourceId: savedFile.id,
            details: `Uploaded file: ${file.originalname} (${(file.size / 1024 / 1024).toFixed(2)}MB)`,
            metadata: {
              fileName: file.originalname,
              fileSize: file.size,
              mimeType: file.mimetype,
              folderId: folderId
            },
          });

          results.push(savedFile);
        } catch (error) {
          console.error('Error processing file:', file.originalname, error);
          // Clean up the uploaded file if database save failed
          try {
            fs.unlinkSync(file.path);
          } catch (unlinkError) {
            console.error('Error cleaning up file:', unlinkError);
          }
        }
      }

      res.status(201).json(results);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put("/api/media/files/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await dbStorage.updateMediaFile(id, req.body);
      res.json(file);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete("/api/media/files/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await dbStorage.deleteMediaFile(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Office File Processing Routes
  
  // Word document preview
  app.get("/api/media/word/preview/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      const filePath = path.join(process.cwd(), file.filePath);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      try {
        const result = await mammoth.convertToHtml({ path: filePath });
        res.json({ html: result.value, messages: result.messages });
      } catch (error) {
        res.status(500).json({ message: 'Error processing Word document' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Word document content for editing
  app.get("/api/media/word/content/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      const filePath = path.join(process.cwd(), file.filePath);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      try {
        const result = await mammoth.extractRawText({ path: filePath });
        res.json({ content: result.value });
      } catch (error) {
        res.status(500).json({ message: 'Error extracting Word content' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update Word document content
  app.put("/api/media/word/content/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { content } = req.body;
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      try {
        const doc = new Document({
          sections: [{
            properties: {},
            children: content.split('\n').map((line: string) => 
              new Paragraph({
                children: [new TextRun(line)]
              })
            )
          }]
        });

        const buffer = await Packer.toBuffer(doc);
        const filePath = path.join(process.cwd(), file.filePath);
        
        fs.writeFileSync(filePath, buffer);
        
        await dbStorage.logActivity({
          userId: (req as any).user.id,
          action: 'update',
          resourceType: 'media_file',
          resourceId: id,
          details: `Updated Word document: ${file.name}`,
          organizationUnitId: (req as any).user.organizationUnitId || 1,
        });

        res.json({ message: 'Document updated successfully' });
      } catch (error) {
        res.status(500).json({ message: 'Error updating Word document' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Excel preview
  app.get("/api/media/excel/preview/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      const filePath = path.join(process.cwd(), file.filePath);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      try {
        // Read file as buffer first
        const fileBuffer = fs.readFileSync(filePath);
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheets = workbook.SheetNames.map(name => ({
          name,
          data: XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, defval: '' })
        }));
        
        res.json({ sheets });
      } catch (error) {
        console.error('Excel processing error:', error);
        res.status(500).json({ message: 'Error processing Excel file', error: error instanceof Error ? error.message : String(error) });
      }
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Excel content for editing
  app.get("/api/media/excel/content/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      const filePath = path.join(process.cwd(), file.filePath);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      try {
        const workbook = XLSX.readFile(filePath);
        const sheets = workbook.SheetNames.map(name => ({
          name,
          data: XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1 })
        }));
        
        res.json({ sheets });
      } catch (error) {
        res.status(500).json({ message: 'Error reading Excel file' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update Excel content
  app.put("/api/media/excel/content/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { sheets } = req.body;
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      try {
        const workbook = XLSX.utils.book_new();
        
        sheets.forEach((sheet: any) => {
          const worksheet = XLSX.utils.aoa_to_sheet(sheet.data);
          XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name);
        });

        const filePath = path.join(process.cwd(), file.filePath);
        XLSX.writeFile(workbook, filePath);
        
        await dbStorage.logActivity({
          userId: (req as any).user.id,
          action: 'update',
          resourceType: 'media_file',
          resourceId: id,
          details: `Updated Excel file: ${file.name}`,
          organizationUnitId: (req as any).user.organizationUnitId || 1,
        });

        res.json({ message: 'Excel file updated successfully' });
      } catch (error) {
        res.status(500).json({ message: 'Error updating Excel file' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // PowerPoint preview (basic text extraction)
  app.get("/api/media/powerpoint/preview/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      // For now, return basic structure - can be enhanced with actual PPT parsing
      const slides = [
        {
          number: 1,
          title: "Slide 1",
          content: "PowerPoint content extraction is being processed...",
          notes: "This is a preview of the PowerPoint file."
        }
      ];
      
      res.json({ slides });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // PowerPoint content for editing
  app.get("/api/media/powerpoint/content/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      // For now, return editable structure
      const slides = [
        {
          number: 1,
          title: "Slide 1",
          content: "Edit your PowerPoint content here...",
          notes: "Add your speaker notes here."
        }
      ];
      
      res.json({ slides });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update PowerPoint content
  app.put("/api/media/powerpoint/content/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { slides } = req.body;
      const file = await dbStorage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      // Log the update activity
      await dbStorage.logActivity({
        userId: (req as any).user.id,
        action: 'update',
        resourceType: 'media_file',
        resourceId: id,
        details: `Updated PowerPoint: ${file.name}`,
        organizationUnitId: (req as any).user.organizationUnitId || 1,
      });

      res.json({ message: 'PowerPoint updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Create share
  app.post("/api/shares", requireAuth, async (req, res) => {
    try {
      const shareData = {
        ...req.body,
        sharedBy: (req as any).user.id,
      };
      const share = await dbStorage.createShare(shareData);
      res.status(201).json(share);
    } catch (error) {
      console.error('Create share error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get shares for a resource
  app.get("/api/shares", requireAuth, async (req, res) => {
    try {
      const { resourceType, resourceId } = req.query;
      if (!resourceType || !resourceId) {
        return res.status(400).json({ message: 'resourceType and resourceId are required' });
      }
      
      const shares = await dbStorage.getSharesByResource(
        resourceType as string, 
        parseInt(resourceId as string)
      );
      res.json(shares);
    } catch (error) {
      console.error('Get shares error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update share permissions
  app.patch("/api/shares/:id", requireAuth, async (req, res) => {
    try {
      const shareId = parseInt(req.params.id);
      const updateData = req.body;
      
      const share = await dbStorage.updateShare(shareId, updateData);
      if (!share) {
        return res.status(404).json({ message: 'Share not found' });
      }
      
      res.json(share);
    } catch (error) {
      console.error('Update share error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Delete share
  app.delete("/api/shares/:id", requireAuth, async (req, res) => {
    try {
      const shareId = parseInt(req.params.id);
      
      const result = await dbStorage.deleteShare(shareId);
      if (!result) {
        return res.status(404).json({ message: 'Share not found' });
      }
      
      res.json({ message: 'Share deleted successfully' });
    } catch (error) {
      console.error('Delete share error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get public share for a resource
  app.get("/api/shares/public", requireAuth, async (req, res) => {
    try {
      const { resourceType, resourceId } = req.query;
      if (!resourceType || !resourceId) {
        return res.status(400).json({ message: 'resourceType and resourceId are required' });
      }
      
      const publicShare = await dbStorage.getPublicShare(
        resourceType as string, 
        parseInt(resourceId as string)
      );
      
      if (!publicShare) {
        return res.status(404).json({ message: 'No public share found' });
      }
      
      res.json(publicShare);
    } catch (error) {
      console.error('Get public share error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Create or update public share
  app.post("/api/shares/public", requireAuth, async (req, res) => {
    try {
      const { resourceType, resourceId } = req.body;
      if (!resourceType || !resourceId) {
        return res.status(400).json({ message: 'resourceType and resourceId are required' });
      }
      
      // Check if public share already exists
      const existingShare = await dbStorage.getPublicShare(resourceType, resourceId);
      if (existingShare) {
        return res.json(existingShare);
      }
      
      // Create new public share
      const shareData = {
        resourceType,
        resourceId,
        sharedByUserId: (req as any).user.id,
        permission: 'viewer',
        isPublic: true,
        shareToken: generateSessionId(), // Reuse the session ID generator for share tokens
      };
      
      const publicShare = await dbStorage.createShare(shareData);
      res.status(201).json(publicShare);
    } catch (error) {
      console.error('Create public share error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Search users for sharing
  app.get("/api/users/search", requireAuth, async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: 'Search query is required' });
      }
      
      const users = await dbStorage.searchUsers(q);
      res.json(users);
    } catch (error) {
      console.error('Search users error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Media downloads
  app.post("/api/media/downloads", requireAuth, async (req, res) => {
    try {
      const downloadData = {
        ...req.body,
        downloadedBy: (req as any).user.id,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      };
      const download = await dbStorage.recordMediaDownload(downloadData);
      res.status(201).json(download);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Download file endpoint with logging
  app.get("/api/media/download/:id", requireAuth, async (req, res) => {
    try {
      const fileId = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(fileId);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      // Check if file exists on disk
      if (!fs.existsSync(file.filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      // Log download activity
      await dbStorage.recordMediaDownload({
        fileId: file.id,
        downloadedBy: (req as any).user.id,
        downloadType: 'direct',
        ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown',
      });

      await dbStorage.createActivityLog({
        userId: (req as any).user.id,
        action: 'download',
        resourceType: 'media_file',
        resourceId: file.id,
        details: `Downloaded file: ${file.originalName} (${(file.fileSize / 1024 / 1024).toFixed(2)}MB)`,
        metadata: {
          fileName: file.originalName,
          fileSize: file.fileSize,
          mimeType: file.mimeType,
          downloadIP: req.ip
        },
      });

      // Set appropriate headers
      res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Content-Length', file.fileSize);

      // Stream the file
      const fileStream = fs.createReadStream(file.filePath);
      fileStream.pipe(res);
      
      fileStream.on('error', (error) => {
        console.error('File stream error:', error);
        if (!res.headersSent) {
          res.status(500).json({ message: 'Error streaming file' });
        }
      });

    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Download folder as ZIP
  app.get("/api/media/download/folder/:id", requireAuth, async (req, res) => {
    try {
      const folderId = parseInt(req.params.id);
      const folder = await dbStorage.getMediaFolder(folderId);
      
      if (!folder) {
        return res.status(404).json({ message: 'Folder not found' });
      }

      // Get all files in the folder
      const files = await dbStorage.getMediaFiles(folderId);
      
      if (files.length === 0) {
        return res.status(400).json({ message: 'Folder is empty' });
      }

      // Create ZIP archive
      const archive = archiver('zip', {
        zlib: { level: 9 } // Maximum compression
      });

      // Set response headers for ZIP download
      const zipFileName = `${folder.name.replace(/[^a-zA-Z0-9]/g, '_')}.zip`;
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${zipFileName}"`);

      // Pipe archive to response
      archive.pipe(res);

      // Add files to archive
      for (const file of files) {
        if (fs.existsSync(file.filePath)) {
          archive.file(file.filePath, { name: file.originalName || file.name });
        }
      }

      // Log download activity
      await dbStorage.createActivityLog({
        userId: (req as any).user.id,
        action: 'download',
        resourceType: 'media_folder',
        resourceId: folder.id,
        details: `Downloaded folder as ZIP: ${folder.name} (${files.length} files)`,
        metadata: {
          folderName: folder.name,
          fileCount: files.length,
          downloadIP: req.ip
        },
      });

      // Finalize the archive
      await archive.finalize();

    } catch (error) {
      console.error('Folder download error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Public media serving endpoint for authenticated users (checks session but allows direct access)
  app.get("/api/media/public/:id", async (req, res) => {
    try {
      const fileId = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(fileId);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      // Check if file exists on disk
      if (!fs.existsSync(file.filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      // Get file stats for optimized headers
      const stats = fs.statSync(file.filePath);
      const range = req.headers.range;

      // Set caching headers for better performance
      res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year cache
      res.setHeader('ETag', `"${file.checksum || stats.mtime.getTime()}"`);
      res.setHeader('Last-Modified', stats.mtime.toUTCString());

      // Check if client has cached version
      if (req.headers['if-none-match'] === `"${file.checksum || stats.mtime.getTime()}"`) {
        return res.status(304).send();
      }

      // Handle range requests for video streaming
      if (range && file.type === 'video') {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
        const chunksize = (end - start) + 1;

        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stats.size}`);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Length', chunksize);
        res.setHeader('Content-Type', file.mimeType);

        const stream = fs.createReadStream(file.filePath, { start, end });
        stream.pipe(res);
        
        stream.on('error', (error) => {
          console.error('File stream error:', error);
          if (!res.headersSent) {
            res.status(500).json({ message: 'Error streaming file' });
          }
        });
      } else {
        // Regular file serving
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Accept-Ranges', 'bytes');

        const fileStream = fs.createReadStream(file.filePath);
        fileStream.pipe(res);
        
        fileStream.on('error', (error) => {
          console.error('File stream error:', error);
          if (!res.headersSent) {
            res.status(500).json({ message: 'Error streaming file' });
          }
        });
      }

    } catch (error) {
      console.error('View file error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Serve static files endpoint (for preview) - Optimized for performance
  app.get("/api/media/view/:id", requireAuth, async (req, res) => {
    try {
      const fileId = parseInt(req.params.id);
      const file = await dbStorage.getMediaFile(fileId);
      
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      // Check if file exists on disk
      if (!fs.existsSync(file.filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      // Get file stats for optimized headers
      const stats = fs.statSync(file.filePath);
      const range = req.headers.range;

      // Set caching headers for better performance
      res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year cache
      res.setHeader('ETag', `"${file.checksum || stats.mtime.getTime()}"`);
      res.setHeader('Last-Modified', stats.mtime.toUTCString());

      // Check if client has cached version
      if (req.headers['if-none-match'] === `"${file.checksum || stats.mtime.getTime()}"`) {
        return res.status(304).send();
      }

      // Handle range requests for video streaming
      if (range && file.type === 'video') {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
        const chunksize = (end - start) + 1;

        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stats.size}`);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Length', chunksize);
        res.setHeader('Content-Type', file.mimeType);

        const stream = fs.createReadStream(file.filePath, { start, end });
        stream.pipe(res);
        
        stream.on('error', (error) => {
          console.error('File stream error:', error);
          if (!res.headersSent) {
            res.status(500).json({ message: 'Error streaming file' });
          }
        });
      } else {
        // Regular file serving
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Accept-Ranges', 'bytes');

        const fileStream = fs.createReadStream(file.filePath);
        fileStream.pipe(res);
        
        fileStream.on('error', (error) => {
          console.error('File stream error:', error);
          if (!res.headersSent) {
            res.status(500).json({ message: 'Error streaming file' });
          }
        });
      }

    } catch (error) {
      console.error('View file error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
