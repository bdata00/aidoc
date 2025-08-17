import { 
  users, organizationUnits, documents, documentCategories, 
  approvalWorkflows, channels, mediaContent, keywords, activityLogs,
  mediaFolders, mediaFiles, mediaShares, mediaDownloads, mediaVersions, shares,
  type User, type InsertUser, type OrganizationUnit, type InsertOrganizationUnit,
  type Document, type InsertDocument, type DocumentCategory, type InsertDocumentCategory,
  type ApprovalWorkflow, type InsertApprovalWorkflow, type Channel, type InsertChannel,
  type MediaContent, type InsertMediaContent, type Keyword, type InsertKeyword,
  type ActivityLog, type InsertActivityLog, type MediaFolder, type InsertMediaFolder,
  type MediaFile, type InsertMediaFile, type MediaShare, type InsertMediaShare,
  type Share, type InsertShare,
  type MediaDownload, type InsertMediaDownload, type MediaVersion, type InsertMediaVersion
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  getUsers(): Promise<User[]>;
  getUsersByOrganizationUnit(ouId: number): Promise<User[]>;

  // Organization Units
  getOrganizationUnit(id: number): Promise<OrganizationUnit | undefined>;
  getOrganizationUnits(): Promise<OrganizationUnit[]>;
  getOrganizationUnitsByLevel(level: number): Promise<OrganizationUnit[]>;
  getOrganizationUnitsByParent(parentId: number): Promise<OrganizationUnit[]>;
  createOrganizationUnit(ou: InsertOrganizationUnit): Promise<OrganizationUnit>;
  updateOrganizationUnit(id: number, ou: Partial<InsertOrganizationUnit>): Promise<OrganizationUnit | undefined>;
  deleteOrganizationUnit(id: number): Promise<boolean>;

  // Documents
  getDocument(id: number): Promise<Document | undefined>;
  getDocuments(): Promise<Document[]>;
  getDocumentsByAuthor(authorId: number): Promise<Document[]>;
  getDocumentsByOrganizationUnit(ouId: number): Promise<Document[]>;
  getDocumentsByStatus(status: string): Promise<Document[]>;
  createDocument(doc: InsertDocument): Promise<Document>;
  updateDocument(id: number, doc: Partial<InsertDocument>): Promise<Document | undefined>;
  deleteDocument(id: number): Promise<boolean>;

  // Document Categories
  getDocumentCategory(id: number): Promise<DocumentCategory | undefined>;
  getDocumentCategories(): Promise<DocumentCategory[]>;
  createDocumentCategory(category: InsertDocumentCategory): Promise<DocumentCategory>;
  updateDocumentCategory(id: number, category: Partial<InsertDocumentCategory>): Promise<DocumentCategory | undefined>;
  deleteDocumentCategory(id: number): Promise<boolean>;

  // Approval Workflows
  getApprovalWorkflow(id: number): Promise<ApprovalWorkflow | undefined>;
  getApprovalWorkflows(): Promise<ApprovalWorkflow[]>;
  getApprovalWorkflowsByDocument(documentId: number): Promise<ApprovalWorkflow[]>;
  getApprovalWorkflowsByApprover(approverId: number): Promise<ApprovalWorkflow[]>;
  createApprovalWorkflow(workflow: InsertApprovalWorkflow): Promise<ApprovalWorkflow>;
  updateApprovalWorkflow(id: number, workflow: Partial<InsertApprovalWorkflow>): Promise<ApprovalWorkflow | undefined>;
  deleteApprovalWorkflow(id: number): Promise<boolean>;

  // Channels
  getChannel(id: number): Promise<Channel | undefined>;
  getChannels(): Promise<Channel[]>;
  getChannelsByOrganizationUnit(ouId: number): Promise<Channel[]>;
  getChannelsByType(type: string): Promise<Channel[]>;
  createChannel(channel: InsertChannel): Promise<Channel>;
  updateChannel(id: number, channel: Partial<InsertChannel>): Promise<Channel | undefined>;
  deleteChannel(id: number): Promise<boolean>;

  // Media Content
  getMediaContent(id: number): Promise<MediaContent | undefined>;
  getMediaContentList(): Promise<MediaContent[]>;
  getMediaContentByChannel(channelId: number): Promise<MediaContent[]>;
  getMediaContentBySentiment(sentiment: string): Promise<MediaContent[]>;
  createMediaContent(content: InsertMediaContent): Promise<MediaContent>;
  updateMediaContent(id: number, content: Partial<InsertMediaContent>): Promise<MediaContent | undefined>;
  deleteMediaContent(id: number): Promise<boolean>;

  // Keywords
  getKeyword(id: number): Promise<Keyword | undefined>;
  getKeywords(): Promise<Keyword[]>;
  getActiveKeywords(): Promise<Keyword[]>;
  createKeyword(keyword: InsertKeyword): Promise<Keyword>;
  updateKeyword(id: number, keyword: Partial<InsertKeyword>): Promise<Keyword | undefined>;
  deleteKeyword(id: number): Promise<boolean>;

  // Activity Logs
  getActivityLog(id: number): Promise<ActivityLog | undefined>;
  getActivityLogs(): Promise<ActivityLog[]>;
  getActivityLogsByUser(userId: number): Promise<ActivityLog[]>;
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;

  // Media Management
  getMediaFolders(parentId?: number | null): Promise<MediaFolder[]>;
  getMediaFolder(id: number): Promise<MediaFolder | undefined>;
  createMediaFolder(folder: InsertMediaFolder): Promise<MediaFolder>;
  updateMediaFolder(id: number, folder: Partial<InsertMediaFolder>): Promise<MediaFolder | undefined>;
  deleteMediaFolder(id: number): Promise<boolean>;
  getMediaFiles(folderId?: number | null): Promise<MediaFile[]>;
  createMediaFile(file: InsertMediaFile): Promise<MediaFile>;
  updateMediaFile(id: number, file: Partial<InsertMediaFile>): Promise<MediaFile | undefined>;
  deleteMediaFile(id: number): Promise<boolean>;
  createMediaShare(share: InsertMediaShare): Promise<MediaShare>;
  recordMediaDownload(download: InsertMediaDownload): Promise<MediaDownload>;

  // Dashboard data
  getDashboardStats(): Promise<{
    totalDocuments: number;
    approvedDocuments: number;
    pendingDocuments: number;
    totalUsers: number;
    totalChannels: number;
    totalOrganizationUnits: number;
  }>;
  getRecentActivities(): Promise<ActivityLog[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private organizationUnits: Map<number, OrganizationUnit> = new Map();
  private documents: Map<number, Document> = new Map();
  private documentCategories: Map<number, DocumentCategory> = new Map();
  private approvalWorkflows: Map<number, ApprovalWorkflow> = new Map();
  private channels: Map<number, Channel> = new Map();
  private mediaContent: Map<number, MediaContent> = new Map();
  private keywords: Map<number, Keyword> = new Map();
  private activityLogs: Map<number, ActivityLog> = new Map();
  private currentId: number = 1;

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed organization units
    const vpdh: OrganizationUnit = {
      id: 1,
      name: "VPDH - Văn phòng điều hành",
      code: "VPDH",
      level: 1,
      parentId: null,
      managerId: null,
      description: "Cấp 1 - Trung ương",
      isActive: true,
      createdAt: new Date(),
    };
    this.organizationUnits.set(1, vpdh);

    const mienBac: OrganizationUnit = {
      id: 2,
      name: "Miền Bắc",
      code: "MB",
      level: 2,
      parentId: 1,
      managerId: null,
      description: "Cấp 2 - Vùng miền",
      isActive: true,
      createdAt: new Date(),
    };
    this.organizationUnits.set(2, mienBac);

    const mienNam: OrganizationUnit = {
      id: 3,
      name: "Miền Nam",
      code: "MN",
      level: 2,
      parentId: 1,
      managerId: null,
      description: "Cấp 2 - Vùng miền",
      isActive: true,
      createdAt: new Date(),
    };
    this.organizationUnits.set(3, mienNam);

    const khoiSanXuat: OrganizationUnit = {
      id: 4,
      name: "Khối Sản Xuất",
      code: "KSX",
      level: 2,
      parentId: 1,
      managerId: null,
      description: "Cấp 2 - Chức năng",
      isActive: true,
      createdAt: new Date(),
    };
    this.organizationUnits.set(4, khoiSanXuat);

    const thacoAutoHP: OrganizationUnit = {
      id: 5,
      name: "THACO AUTO Hải Phòng",
      code: "TAHP",
      level: 3,
      parentId: 2,
      managerId: null,
      description: "Cấp 3 - Chi nhánh",
      isActive: true,
      createdAt: new Date(),
    };
    this.organizationUnits.set(5, thacoAutoHP);

    const thacoAutoBD: OrganizationUnit = {
      id: 6,
      name: "THACO AUTO Bình Dương",
      code: "TABD",
      level: 3,
      parentId: 3,
      managerId: null,
      description: "Cấp 3 - Chi nhánh",
      isActive: true,
      createdAt: new Date(),
    };
    this.organizationUnits.set(6, thacoAutoBD);

    // Seed admin user
    const adminUser: User = {
      id: 1,
      username: "admin",
      password: "password",
      email: "admin@thaco.com.vn",
      fullName: "Nguyễn Văn An",
      role: "super_admin",
      organizationUnitId: 1,
      isActive: true,
      createdAt: new Date(),
    };
    this.users.set(1, adminUser);

    // Seed more users
    const users = [
      {
        id: 2,
        username: "tbinh",
        password: "password",
        email: "tbinh@thaco.com.vn",
        fullName: "Trần Thị Bình",
        role: "editor" as const,
        organizationUnitId: 2,
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: 3,
        username: "lcuong",
        password: "password",
        email: "lcuong@thaco.com.vn",
        fullName: "Lê Văn Cường",
        role: "editor" as const,
        organizationUnitId: 3,
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: 4,
        username: "pmduc",
        password: "password",
        email: "pmduc@thaco.com.vn",
        fullName: "Phạm Minh Đức",
        role: "unit_admin" as const,
        organizationUnitId: 5,
        isActive: true,
        createdAt: new Date(),
      },
    ];

    users.forEach(user => this.users.set(user.id, user));

    this.currentId = 7;
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...updateData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: number): Promise<boolean> {
    return this.users.delete(id);
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUsersByOrganizationUnit(ouId: number): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.organizationUnitId === ouId);
  }

  async searchUsers(query: string): Promise<User[]> {
    const searchTerm = query.toLowerCase().trim();
    return Array.from(this.users.values()).filter(user => 
      user.fullName.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm) ||
      user.username.toLowerCase().includes(searchTerm)
    );
  }

  // Organization Unit methods
  async getOrganizationUnit(id: number): Promise<OrganizationUnit | undefined> {
    return this.organizationUnits.get(id);
  }

  async getOrganizationUnits(): Promise<OrganizationUnit[]> {
    return Array.from(this.organizationUnits.values());
  }

  async getOrganizationUnitsByLevel(level: number): Promise<OrganizationUnit[]> {
    return Array.from(this.organizationUnits.values()).filter(ou => ou.level === level);
  }

  async getOrganizationUnitsByParent(parentId: number): Promise<OrganizationUnit[]> {
    return Array.from(this.organizationUnits.values()).filter(ou => ou.parentId === parentId);
  }

  async createOrganizationUnit(insertOu: InsertOrganizationUnit): Promise<OrganizationUnit> {
    const id = this.currentId++;
    const ou: OrganizationUnit = {
      ...insertOu,
      id,
      createdAt: new Date(),
    };
    this.organizationUnits.set(id, ou);
    return ou;
  }

  async updateOrganizationUnit(id: number, updateData: Partial<InsertOrganizationUnit>): Promise<OrganizationUnit | undefined> {
    const ou = this.organizationUnits.get(id);
    if (!ou) return undefined;

    const updatedOu = { ...ou, ...updateData };
    this.organizationUnits.set(id, updatedOu);
    return updatedOu;
  }

  async deleteOrganizationUnit(id: number): Promise<boolean> {
    return this.organizationUnits.delete(id);
  }

  // Document methods
  async getDocument(id: number): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values());
  }

  async getDocumentsByAuthor(authorId: number): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(doc => doc.authorId === authorId);
  }

  async getDocumentsByOrganizationUnit(ouId: number): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(doc => doc.organizationUnitId === ouId);
  }

  async getDocumentsByStatus(status: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(doc => doc.status === status);
  }

  async createDocument(insertDoc: InsertDocument): Promise<Document> {
    const id = this.currentId++;
    const doc: Document = {
      ...insertDoc,
      id,
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.documents.set(id, doc);
    return doc;
  }

  async updateDocument(id: number, updateData: Partial<InsertDocument>): Promise<Document | undefined> {
    const doc = this.documents.get(id);
    if (!doc) return undefined;

    const updatedDoc = { 
      ...doc, 
      ...updateData, 
      updatedAt: new Date(),
      version: doc.version + 1
    };
    this.documents.set(id, updatedDoc);
    return updatedDoc;
  }

  async deleteDocument(id: number): Promise<boolean> {
    return this.documents.delete(id);
  }

  // Document Category methods
  async getDocumentCategory(id: number): Promise<DocumentCategory | undefined> {
    return this.documentCategories.get(id);
  }

  async getDocumentCategories(): Promise<DocumentCategory[]> {
    return Array.from(this.documentCategories.values());
  }

  async createDocumentCategory(insertCategory: InsertDocumentCategory): Promise<DocumentCategory> {
    const id = this.currentId++;
    const category: DocumentCategory = {
      ...insertCategory,
      id,
      createdAt: new Date(),
    };
    this.documentCategories.set(id, category);
    return category;
  }

  async updateDocumentCategory(id: number, updateData: Partial<InsertDocumentCategory>): Promise<DocumentCategory | undefined> {
    const category = this.documentCategories.get(id);
    if (!category) return undefined;

    const updatedCategory = { ...category, ...updateData };
    this.documentCategories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteDocumentCategory(id: number): Promise<boolean> {
    return this.documentCategories.delete(id);
  }

  // Approval Workflow methods
  async getApprovalWorkflow(id: number): Promise<ApprovalWorkflow | undefined> {
    return this.approvalWorkflows.get(id);
  }

  async getApprovalWorkflows(): Promise<ApprovalWorkflow[]> {
    return Array.from(this.approvalWorkflows.values());
  }

  async getApprovalWorkflowsByDocument(documentId: number): Promise<ApprovalWorkflow[]> {
    return Array.from(this.approvalWorkflows.values()).filter(wf => wf.documentId === documentId);
  }

  async getApprovalWorkflowsByApprover(approverId: number): Promise<ApprovalWorkflow[]> {
    return Array.from(this.approvalWorkflows.values()).filter(wf => wf.approverId === approverId);
  }

  async createApprovalWorkflow(insertWorkflow: InsertApprovalWorkflow): Promise<ApprovalWorkflow> {
    const id = this.currentId++;
    const workflow: ApprovalWorkflow = {
      ...insertWorkflow,
      id,
      approvedAt: null,
      createdAt: new Date(),
    };
    this.approvalWorkflows.set(id, workflow);
    return workflow;
  }

  async updateApprovalWorkflow(id: number, updateData: Partial<InsertApprovalWorkflow>): Promise<ApprovalWorkflow | undefined> {
    const workflow = this.approvalWorkflows.get(id);
    if (!workflow) return undefined;

    const updatedWorkflow = { 
      ...workflow, 
      ...updateData,
      approvedAt: updateData.status === 'approved' ? new Date() : workflow.approvedAt
    };
    this.approvalWorkflows.set(id, updatedWorkflow);
    return updatedWorkflow;
  }

  async deleteApprovalWorkflow(id: number): Promise<boolean> {
    return this.approvalWorkflows.delete(id);
  }

  // Channel methods
  async getChannel(id: number): Promise<Channel | undefined> {
    return this.channels.get(id);
  }

  async getChannels(): Promise<Channel[]> {
    return Array.from(this.channels.values());
  }

  async getChannelsByOrganizationUnit(ouId: number): Promise<Channel[]> {
    return Array.from(this.channels.values()).filter(channel => channel.organizationUnitId === ouId);
  }

  async getChannelsByType(type: string): Promise<Channel[]> {
    return Array.from(this.channels.values()).filter(channel => channel.type === type);
  }

  async createChannel(insertChannel: InsertChannel): Promise<Channel> {
    const id = this.currentId++;
    const channel: Channel = {
      ...insertChannel,
      id,
      createdAt: new Date(),
    };
    this.channels.set(id, channel);
    return channel;
  }

  async updateChannel(id: number, updateData: Partial<InsertChannel>): Promise<Channel | undefined> {
    const channel = this.channels.get(id);
    if (!channel) return undefined;

    const updatedChannel = { ...channel, ...updateData };
    this.channels.set(id, updatedChannel);
    return updatedChannel;
  }

  async deleteChannel(id: number): Promise<boolean> {
    return this.channels.delete(id);
  }

  // Media Content methods
  async getMediaContent(id: number): Promise<MediaContent | undefined> {
    return this.mediaContent.get(id);
  }

  async getMediaContentList(): Promise<MediaContent[]> {
    return Array.from(this.mediaContent.values());
  }

  async getMediaContentByChannel(channelId: number): Promise<MediaContent[]> {
    return Array.from(this.mediaContent.values()).filter(content => content.channelId === channelId);
  }

  async getMediaContentBySentiment(sentiment: string): Promise<MediaContent[]> {
    return Array.from(this.mediaContent.values()).filter(content => content.sentiment === sentiment);
  }

  async createMediaContent(insertContent: InsertMediaContent): Promise<MediaContent> {
    const id = this.currentId++;
    const content: MediaContent = {
      ...insertContent,
      id,
      createdAt: new Date(),
    };
    this.mediaContent.set(id, content);
    return content;
  }

  async updateMediaContent(id: number, updateData: Partial<InsertMediaContent>): Promise<MediaContent | undefined> {
    const content = this.mediaContent.get(id);
    if (!content) return undefined;

    const updatedContent = { ...content, ...updateData };
    this.mediaContent.set(id, updatedContent);
    return updatedContent;
  }

  async deleteMediaContent(id: number): Promise<boolean> {
    return this.mediaContent.delete(id);
  }

  // Keyword methods
  async getKeyword(id: number): Promise<Keyword | undefined> {
    return this.keywords.get(id);
  }

  async getKeywords(): Promise<Keyword[]> {
    return Array.from(this.keywords.values());
  }

  async getActiveKeywords(): Promise<Keyword[]> {
    return Array.from(this.keywords.values()).filter(keyword => keyword.isActive);
  }

  async createKeyword(insertKeyword: InsertKeyword): Promise<Keyword> {
    const id = this.currentId++;
    const keyword: Keyword = {
      ...insertKeyword,
      id,
      createdAt: new Date(),
    };
    this.keywords.set(id, keyword);
    return keyword;
  }

  async updateKeyword(id: number, updateData: Partial<InsertKeyword>): Promise<Keyword | undefined> {
    const keyword = this.keywords.get(id);
    if (!keyword) return undefined;

    const updatedKeyword = { ...keyword, ...updateData };
    this.keywords.set(id, updatedKeyword);
    return updatedKeyword;
  }

  async deleteKeyword(id: number): Promise<boolean> {
    return this.keywords.delete(id);
  }

  // Activity Log methods
  async getActivityLog(id: number): Promise<ActivityLog | undefined> {
    return this.activityLogs.get(id);
  }

  async getActivityLogs(): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getActivityLogsByUser(userId: number): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values())
      .filter(log => log.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createActivityLog(insertLog: InsertActivityLog): Promise<ActivityLog> {
    const id = this.currentId++;
    const log: ActivityLog = {
      ...insertLog,
      id,
      createdAt: new Date(),
    };
    this.activityLogs.set(id, log);
    return log;
  }

  // Dashboard methods
  async getDashboardStats(): Promise<{
    totalDocuments: number;
    approvedDocuments: number;
    pendingDocuments: number;
    totalUsers: number;
    totalChannels: number;
    totalOrganizationUnits: number;
  }> {
    return {
      totalDocuments: this.documents.size,
      approvedDocuments: Array.from(this.documents.values()).filter(doc => doc.status === 'approved').length,
      pendingDocuments: Array.from(this.documents.values()).filter(doc => doc.status === 'pending').length,
      totalUsers: this.users.size,
      totalChannels: this.channels.size,
      totalOrganizationUnits: this.organizationUnits.size,
    };
  }

  async getRecentActivities(): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 10);
  }

  // Media Management - Mock implementations for MemStorage
  async getMediaFolders(parentId?: number | null): Promise<MediaFolder[]> {
    return [];
  }

  async getMediaFolder(id: number): Promise<MediaFolder | undefined> {
    return undefined;
  }

  async createMediaFolder(folder: InsertMediaFolder): Promise<MediaFolder> {
    throw new Error("Media management not implemented in MemStorage");
  }

  async updateMediaFolder(id: number, folder: Partial<InsertMediaFolder>): Promise<MediaFolder | undefined> {
    return undefined;
  }

  async deleteMediaFolder(id: number): Promise<boolean> {
    return false;
  }

  async getMediaFiles(folderId?: number | null): Promise<MediaFile[]> {
    return [];
  }

  async createMediaFile(file: InsertMediaFile): Promise<MediaFile> {
    throw new Error("Media management not implemented in MemStorage");
  }

  async updateMediaFile(id: number, file: Partial<InsertMediaFile>): Promise<MediaFile | undefined> {
    return undefined;
  }

  async deleteMediaFile(id: number): Promise<boolean> {
    return false;
  }

  async createMediaShare(share: InsertMediaShare): Promise<MediaShare> {
    throw new Error("Media management not implemented in MemStorage");
  }

  async recordMediaDownload(download: InsertMediaDownload): Promise<MediaDownload> {
    throw new Error("Media management not implemented in MemStorage");
  }
}

import { db } from "./db";
import { eq, desc, and, isNull, asc, or, ilike } from "drizzle-orm";

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount > 0;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUsersByOrganizationUnit(ouId: number): Promise<User[]> {
    return await db.select().from(users).where(eq(users.organizationUnitId, ouId));
  }

  // Organization Units
  async getOrganizationUnit(id: number): Promise<OrganizationUnit | undefined> {
    const [unit] = await db.select().from(organizationUnits).where(eq(organizationUnits.id, id));
    return unit || undefined;
  }

  async getOrganizationUnits(): Promise<OrganizationUnit[]> {
    return await db.select().from(organizationUnits);
  }

  async getOrganizationUnitsByLevel(level: number): Promise<OrganizationUnit[]> {
    return await db.select().from(organizationUnits).where(eq(organizationUnits.level, level));
  }

  async getOrganizationUnitsByParent(parentId: number): Promise<OrganizationUnit[]> {
    return await db.select().from(organizationUnits).where(eq(organizationUnits.parentId, parentId));
  }

  async createOrganizationUnit(insertOu: InsertOrganizationUnit): Promise<OrganizationUnit> {
    const [unit] = await db
      .insert(organizationUnits)
      .values(insertOu)
      .returning();
    return unit;
  }

  async updateOrganizationUnit(id: number, updateData: Partial<InsertOrganizationUnit>): Promise<OrganizationUnit | undefined> {
    const [unit] = await db
      .update(organizationUnits)
      .set(updateData)
      .where(eq(organizationUnits.id, id))
      .returning();
    return unit || undefined;
  }

  async deleteOrganizationUnit(id: number): Promise<boolean> {
    const result = await db.delete(organizationUnits).where(eq(organizationUnits.id, id));
    return result.rowCount > 0;
  }

  // Documents
  async getDocument(id: number): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc || undefined;
  }

  async getDocuments(): Promise<Document[]> {
    return await db.select().from(documents);
  }

  async getDocumentsByAuthor(authorId: number): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.authorId, authorId));
  }

  async getDocumentsByOrganizationUnit(ouId: number): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.organizationUnitId, ouId));
  }

  async getDocumentsByStatus(status: string): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.status, status));
  }

  async createDocument(insertDoc: InsertDocument): Promise<Document> {
    const [doc] = await db
      .insert(documents)
      .values(insertDoc)
      .returning();
    return doc;
  }

  async updateDocument(id: number, updateData: Partial<InsertDocument>): Promise<Document | undefined> {
    const [doc] = await db
      .update(documents)
      .set(updateData)
      .where(eq(documents.id, id))
      .returning();
    return doc || undefined;
  }

  async deleteDocument(id: number): Promise<boolean> {
    const result = await db.delete(documents).where(eq(documents.id, id));
    return result.rowCount > 0;
  }

  // Document Categories
  async getDocumentCategory(id: number): Promise<DocumentCategory | undefined> {
    const [category] = await db.select().from(documentCategories).where(eq(documentCategories.id, id));
    return category || undefined;
  }

  async getDocumentCategories(): Promise<DocumentCategory[]> {
    return await db.select().from(documentCategories);
  }

  async createDocumentCategory(insertCategory: InsertDocumentCategory): Promise<DocumentCategory> {
    const [category] = await db
      .insert(documentCategories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async updateDocumentCategory(id: number, updateData: Partial<InsertDocumentCategory>): Promise<DocumentCategory | undefined> {
    const [category] = await db
      .update(documentCategories)
      .set(updateData)
      .where(eq(documentCategories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteDocumentCategory(id: number): Promise<boolean> {
    const result = await db.delete(documentCategories).where(eq(documentCategories.id, id));
    return result.rowCount > 0;
  }

  // Approval Workflows
  async getApprovalWorkflow(id: number): Promise<ApprovalWorkflow | undefined> {
    const [workflow] = await db.select().from(approvalWorkflows).where(eq(approvalWorkflows.id, id));
    return workflow || undefined;
  }

  async getApprovalWorkflows(): Promise<ApprovalWorkflow[]> {
    return await db.select().from(approvalWorkflows);
  }

  async getApprovalWorkflowsByDocument(documentId: number): Promise<ApprovalWorkflow[]> {
    return await db.select().from(approvalWorkflows).where(eq(approvalWorkflows.documentId, documentId));
  }

  async getApprovalWorkflowsByApprover(approverId: number): Promise<ApprovalWorkflow[]> {
    return await db.select().from(approvalWorkflows).where(eq(approvalWorkflows.approverId, approverId));
  }

  async createApprovalWorkflow(insertWorkflow: InsertApprovalWorkflow): Promise<ApprovalWorkflow> {
    const [workflow] = await db
      .insert(approvalWorkflows)
      .values(insertWorkflow)
      .returning();
    return workflow;
  }

  async updateApprovalWorkflow(id: number, updateData: Partial<InsertApprovalWorkflow>): Promise<ApprovalWorkflow | undefined> {
    const [workflow] = await db
      .update(approvalWorkflows)
      .set(updateData)
      .where(eq(approvalWorkflows.id, id))
      .returning();
    return workflow || undefined;
  }

  async deleteApprovalWorkflow(id: number): Promise<boolean> {
    const result = await db.delete(approvalWorkflows).where(eq(approvalWorkflows.id, id));
    return result.rowCount > 0;
  }

  // Channels
  async getChannel(id: number): Promise<Channel | undefined> {
    const [channel] = await db.select().from(channels).where(eq(channels.id, id));
    return channel || undefined;
  }

  async getChannels(): Promise<Channel[]> {
    return await db.select().from(channels);
  }

  async getChannelsByOrganizationUnit(ouId: number): Promise<Channel[]> {
    return await db.select().from(channels).where(eq(channels.organizationUnitId, ouId));
  }

  async getChannelsByType(type: string): Promise<Channel[]> {
    return await db.select().from(channels).where(eq(channels.type, type));
  }

  async createChannel(insertChannel: InsertChannel): Promise<Channel> {
    const [channel] = await db
      .insert(channels)
      .values(insertChannel)
      .returning();
    return channel;
  }

  async updateChannel(id: number, updateData: Partial<InsertChannel>): Promise<Channel | undefined> {
    const [channel] = await db
      .update(channels)
      .set(updateData)
      .where(eq(channels.id, id))
      .returning();
    return channel || undefined;
  }

  async deleteChannel(id: number): Promise<boolean> {
    const result = await db.delete(channels).where(eq(channels.id, id));
    return result.rowCount > 0;
  }

  // Media Content
  async getMediaContent(id: number): Promise<MediaContent | undefined> {
    const [content] = await db.select().from(mediaContent).where(eq(mediaContent.id, id));
    return content || undefined;
  }

  async getMediaContentList(): Promise<MediaContent[]> {
    return await db.select().from(mediaContent);
  }

  async getMediaContentByChannel(channelId: number): Promise<MediaContent[]> {
    return await db.select().from(mediaContent).where(eq(mediaContent.channelId, channelId));
  }

  async getMediaContentBySentiment(sentiment: string): Promise<MediaContent[]> {
    return await db.select().from(mediaContent).where(eq(mediaContent.sentiment, sentiment));
  }

  async createMediaContent(insertContent: InsertMediaContent): Promise<MediaContent> {
    const [content] = await db
      .insert(mediaContent)
      .values(insertContent)
      .returning();
    return content;
  }

  async updateMediaContent(id: number, updateData: Partial<InsertMediaContent>): Promise<MediaContent | undefined> {
    const [content] = await db
      .update(mediaContent)
      .set(updateData)
      .where(eq(mediaContent.id, id))
      .returning();
    return content || undefined;
  }

  async deleteMediaContent(id: number): Promise<boolean> {
    const result = await db.delete(mediaContent).where(eq(mediaContent.id, id));
    return result.rowCount > 0;
  }

  // Keywords
  async getKeyword(id: number): Promise<Keyword | undefined> {
    const [keyword] = await db.select().from(keywords).where(eq(keywords.id, id));
    return keyword || undefined;
  }

  async getKeywords(): Promise<Keyword[]> {
    return await db.select().from(keywords);
  }

  async getActiveKeywords(): Promise<Keyword[]> {
    return await db.select().from(keywords).where(eq(keywords.isActive, true));
  }

  async createKeyword(insertKeyword: InsertKeyword): Promise<Keyword> {
    const [keyword] = await db
      .insert(keywords)
      .values(insertKeyword)
      .returning();
    return keyword;
  }

  async updateKeyword(id: number, updateData: Partial<InsertKeyword>): Promise<Keyword | undefined> {
    const [keyword] = await db
      .update(keywords)
      .set(updateData)
      .where(eq(keywords.id, id))
      .returning();
    return keyword || undefined;
  }

  async deleteKeyword(id: number): Promise<boolean> {
    const result = await db.delete(keywords).where(eq(keywords.id, id));
    return result.rowCount > 0;
  }

  // Media Management
  async getMediaFolders(parentId: number | null = null): Promise<MediaFolder[]> {
    if (parentId === null) {
      return await db.select().from(mediaFolders).where(isNull(mediaFolders.parentId)).orderBy(asc(mediaFolders.name));
    }
    return await db.select().from(mediaFolders).where(eq(mediaFolders.parentId, parentId)).orderBy(asc(mediaFolders.name));
  }

  async getMediaFolder(id: number): Promise<MediaFolder | undefined> {
    const [folder] = await db.select().from(mediaFolders).where(eq(mediaFolders.id, id));
    return folder || undefined;
  }

  async createMediaFolder(folderData: InsertMediaFolder): Promise<MediaFolder> {
    const path = folderData.parentId ? `/${folderData.name}` : folderData.name; // Simplified path logic
    const [folder] = await db
      .insert(mediaFolders)
      .values({ ...folderData, path })
      .returning();
    return folder;
  }

  async updateMediaFolder(id: number, updateData: Partial<InsertMediaFolder>): Promise<MediaFolder | undefined> {
    const [folder] = await db
      .update(mediaFolders)
      .set(updateData)
      .where(eq(mediaFolders.id, id))
      .returning();
    return folder || undefined;
  }

  async deleteMediaFolder(id: number): Promise<boolean> {
    const result = await db.delete(mediaFolders).where(eq(mediaFolders.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getMediaFiles(folderId: number | null = null): Promise<MediaFile[]> {
    if (folderId === null) {
      return await db.select().from(mediaFiles).where(isNull(mediaFiles.folderId)).orderBy(asc(mediaFiles.name));
    }
    return await db.select().from(mediaFiles).where(eq(mediaFiles.folderId, folderId)).orderBy(asc(mediaFiles.name));
  }

  async getMediaFile(id: number): Promise<MediaFile | undefined> {
    const [file] = await db.select().from(mediaFiles).where(eq(mediaFiles.id, id));
    return file || undefined;
  }

  async createMediaFile(fileData: InsertMediaFile): Promise<MediaFile> {
    const [file] = await db
      .insert(mediaFiles)
      .values(fileData)
      .returning();
    return file;
  }

  async updateMediaFile(id: number, updateData: Partial<InsertMediaFile>): Promise<MediaFile | undefined> {
    const [file] = await db
      .update(mediaFiles)
      .set(updateData)
      .where(eq(mediaFiles.id, id))
      .returning();
    return file || undefined;
  }

  async deleteMediaFile(id: number): Promise<boolean> {
    const result = await db.delete(mediaFiles).where(eq(mediaFiles.id, id));
    return (result.rowCount || 0) > 0;
  }

  async createMediaShare(shareData: InsertMediaShare): Promise<MediaShare> {
    const shareToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const [share] = await db
      .insert(mediaShares)
      .values({ ...shareData, shareToken })
      .returning();
    return share;
  }

  async recordMediaDownload(downloadData: InsertMediaDownload): Promise<MediaDownload> {
    const [download] = await db
      .insert(mediaDownloads)
      .values(downloadData)
      .returning();
    return download;
  }

  // Shares functionality
  async createShare(shareData: any): Promise<any> {
    const [share] = await db
      .insert(shares)
      .values(shareData)
      .returning();
    return share;
  }

  async getSharesByResource(resourceType: string, resourceId: number): Promise<any[]> {
    return await db
      .select({
        id: shares.id,
        resourceType: shares.resourceType,
        resourceId: shares.resourceId,
        sharedByUserId: shares.sharedByUserId,
        sharedWithEmail: shares.sharedWithEmail,
        sharedWithUserId: shares.sharedWithUserId,
        permission: shares.permission,
        isPublic: shares.isPublic,
        shareToken: shares.shareToken,
        createdAt: shares.createdAt,
        sharedWithUser: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        }
      })
      .from(shares)
      .leftJoin(users, eq(shares.sharedWithUserId, users.id))
      .where(and(
        eq(shares.resourceType, resourceType),
        eq(shares.resourceId, resourceId),
        eq(shares.isPublic, false)
      ));
  }

  async getPublicShare(resourceType: string, resourceId: number): Promise<any | undefined> {
    const [share] = await db
      .select()
      .from(shares)
      .where(and(
        eq(shares.resourceType, resourceType),
        eq(shares.resourceId, resourceId),
        eq(shares.isPublic, true)
      ));
    return share || undefined;
  }

  async updateShare(shareId: number, updateData: any): Promise<any | undefined> {
    const [share] = await db
      .update(shares)
      .set(updateData)
      .where(eq(shares.id, shareId))
      .returning();
    return share || undefined;
  }

  async deleteShare(shareId: number): Promise<boolean> {
    const result = await db.delete(shares).where(eq(shares.id, shareId));
    return (result.rowCount || 0) > 0;
  }

  async searchUsers(query: string): Promise<any[]> {
    return await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        username: users.username,
      })
      .from(users)
      .where(or(
        ilike(users.fullName, `%${query}%`),
        ilike(users.email, `%${query}%`),
        ilike(users.username, `%${query}%`)
      ))
      .limit(10);
  }

  // Activity Logs
  async getActivityLog(id: number): Promise<ActivityLog | undefined> {
    const [log] = await db.select().from(activityLogs).where(eq(activityLogs.id, id));
    return log || undefined;
  }

  async getActivityLogs(): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt));
  }

  async getActivityLogsByUser(userId: number): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs).where(eq(activityLogs.userId, userId)).orderBy(desc(activityLogs.createdAt));
  }

  async createActivityLog(insertLog: InsertActivityLog): Promise<ActivityLog> {
    const [log] = await db
      .insert(activityLogs)
      .values(insertLog)
      .returning();
    return log;
  }

  // Dashboard data
  async getDashboardStats(): Promise<{
    totalDocuments: number;
    approvedDocuments: number;
    pendingDocuments: number;
    totalUsers: number;
    totalChannels: number;
    totalOrganizationUnits: number;
  }> {
    const allDocuments = await db.select().from(documents);
    const allUsers = await db.select().from(users);
    const allChannels = await db.select().from(channels);
    const allOrgUnits = await db.select().from(organizationUnits);

    return {
      totalDocuments: allDocuments.length,
      approvedDocuments: allDocuments.filter(doc => doc.status === 'approved').length,
      pendingDocuments: allDocuments.filter(doc => doc.status === 'pending').length,
      totalUsers: allUsers.length,
      totalChannels: allChannels.length,
      totalOrganizationUnits: allOrgUnits.length,
    };
  }

  async getRecentActivities(): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(10);
  }

  // Sharing functionality
  async createShare(shareData: InsertShare): Promise<Share> {
    const [share] = await db
      .insert(shares)
      .values(shareData)
      .returning();
    return share;
  }

  async getSharesByResource(resourceType: string, resourceId: number): Promise<Share[]> {
    const sharesList = await db
      .select()
      .from(shares)
      .where(
        and(
          eq(shares.resourceType, resourceType),
          eq(shares.resourceId, resourceId)
        )
      );
    
    // Get user info for each share
    const sharesWithUsers = await Promise.all(
      sharesList.map(async (share) => {
        if (share.sharedWithUserId) {
          const user = await this.getUser(share.sharedWithUserId);
          return { ...share, sharedWithUser: user };
        }
        return share;
      })
    );
    
    return sharesWithUsers;
  }

  async updateShare(id: number, updateData: Partial<InsertShare>): Promise<Share | undefined> {
    const [share] = await db
      .update(shares)
      .set(updateData)
      .where(eq(shares.id, id))
      .returning();
    return share || undefined;
  }

  async deleteShare(id: number): Promise<boolean> {
    const result = await db.delete(shares).where(eq(shares.id, id));
    return (result.rowCount || 0) > 0;
  }

  async searchUsers(query: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        or(
          ilike(users.fullName, `%${query}%`),
          ilike(users.email, `%${query}%`),
          ilike(users.username, `%${query}%`)
        )
      )
      .limit(10);
  }
}

export const storage = new DatabaseStorage();
