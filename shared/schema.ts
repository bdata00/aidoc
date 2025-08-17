import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table with role-based access control
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull(), // super_admin, region_admin, unit_admin, editor, viewer
  organizationUnitId: integer("organization_unit_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// 3-level organizational hierarchy
export const organizationUnits = pgTable("organization_units", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  level: integer("level").notNull(), // 1, 2, 3
  parentId: integer("parent_id"),
  managerId: integer("manager_id"),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Documents and content management
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // pdf, doc, image, video, audio
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size"),
  tags: text("tags").array(),
  categoryId: integer("category_id"),
  authorId: integer("author_id").notNull(),
  organizationUnitId: integer("organization_unit_id").notNull(),
  status: text("status").notNull().default("draft"), // draft, pending, approved, published, rejected
  version: integer("version").default(1),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document categories for organization
export const documentCategories = pgTable("document_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  parentId: integer("parent_id"),
  organizationUnitId: integer("organization_unit_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Approval workflows
export const approvalWorkflows = pgTable("approval_workflows", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull(),
  approverId: integer("approver_id").notNull(),
  status: text("status").notNull(), // pending, approved, rejected
  comments: text("comments"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Communication channels
export const channels = pgTable("channels", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // website, facebook, youtube, instagram, twitter
  url: text("url"),
  description: text("description"),
  responsibleUserId: integer("responsible_user_id"),
  organizationUnitId: integer("organization_unit_id"),
  region: text("region"),
  platform: text("platform"),
  category: text("category"),
  isActive: boolean("is_active").default(true),
  metrics: jsonb("metrics"), // likes, shares, comments, views
  createdAt: timestamp("created_at").defaultNow(),
});

// Press and media content archiving
export const mediaContent = pgTable("media_content", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content"),
  source: text("source").notNull(),
  sourceUrl: text("source_url"),
  publishedAt: timestamp("published_at"),
  topic: text("topic"),
  sentiment: text("sentiment"), // positive, neutral, negative
  channelId: integer("channel_id"),
  authorId: integer("author_id"),
  isProcessed: boolean("is_processed").default(false),
  tags: text("tags").array(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Keywords for content monitoring
export const keywords = pgTable("keywords", {
  id: serial("id").primaryKey(),
  keyword: text("keyword").notNull(),
  category: text("category"),
  priority: text("priority").notNull(), // high, medium, low
  alertThreshold: integer("alert_threshold").default(24), // hours
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Activity logs for audit trail
export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  action: text("action").notNull(),
  resourceType: text("resource_type").notNull(),
  resourceId: integer("resource_id"),
  details: text("details"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sharing system for files and folders
export const shares = pgTable("shares", {
  id: serial("id").primaryKey(),
  resourceType: text("resource_type").notNull(), // "file" or "folder"
  resourceId: integer("resource_id").notNull(),
  sharedByUserId: integer("shared_by_user_id").notNull(),
  sharedWithUserId: integer("shared_with_user_id"),
  sharedWithEmail: text("shared_with_email"),
  permission: text("permission").notNull().default("viewer"), // "viewer", "editor"
  shareToken: text("share_token").unique(),
  isPublic: boolean("is_public").default(false),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  confirmPassword: z.string().min(8),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const insertOrganizationUnitSchema = createInsertSchema(organizationUnits).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  version: true,
});

export const insertDocumentCategorySchema = createInsertSchema(documentCategories).omit({
  id: true,
  createdAt: true,
});

export const insertApprovalWorkflowSchema = createInsertSchema(approvalWorkflows).omit({
  id: true,
  createdAt: true,
  approvedAt: true,
});

export const insertChannelSchema = createInsertSchema(channels).omit({
  id: true,
  createdAt: true,
});

export const insertMediaContentSchema = createInsertSchema(mediaContent).omit({
  id: true,
  createdAt: true,
});

export const insertKeywordSchema = createInsertSchema(keywords).omit({
  id: true,
  createdAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true,
});

export const insertShareSchema = createInsertSchema(shares).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type OrganizationUnit = typeof organizationUnits.$inferSelect;
export type InsertOrganizationUnit = z.infer<typeof insertOrganizationUnitSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type DocumentCategory = typeof documentCategories.$inferSelect;
export type InsertDocumentCategory = z.infer<typeof insertDocumentCategorySchema>;
export type ApprovalWorkflow = typeof approvalWorkflows.$inferSelect;
export type InsertApprovalWorkflow = z.infer<typeof insertApprovalWorkflowSchema>;
export type Channel = typeof channels.$inferSelect;
export type InsertChannel = z.infer<typeof insertChannelSchema>;
export type MediaContent = typeof mediaContent.$inferSelect;
export type InsertMediaContent = z.infer<typeof insertMediaContentSchema>;
export type Keyword = typeof keywords.$inferSelect;
export type InsertKeyword = z.infer<typeof insertKeywordSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type Share = typeof shares.$inferSelect;
export type InsertShare = z.infer<typeof insertShareSchema>;

// Media Management Tables

// Tag colors for media items (24 predefined colors)
export const TAG_COLORS = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green',
  'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo',
  'violet', 'purple', 'fuchsia', 'pink', 'rose', 'gray',
  'slate', 'zinc', 'neutral', 'stone', 'warmGray', 'coolGray'
] as const;

// User permissions for media items
export const mediaPermissions = pgTable("media_permissions", {
  id: serial("id").primaryKey(),
  resourceType: text("resource_type").notNull(), // folder, file
  resourceId: integer("resource_id").notNull(),
  userId: integer("user_id").notNull(),
  permission: text("permission").notNull(), // view, edit, admin
  grantedBy: integer("granted_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Media folders and albums
export const mediaFolders = pgTable("media_folders", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // folder, album
  parentId: integer("parent_id"), // for nested folders
  path: text("path").notNull(), // full path for quick lookup
  description: text("description"),
  permissions: text("permissions").notNull().default("edit"), // view, edit
  tags: text("tags").array(), // 24 color-coded tags
  isStarred: boolean("is_starred").default(false),
  createdBy: integer("created_by").notNull(),
  lastModifiedBy: integer("last_modified_by"),
  organizationUnitId: integer("organization_unit_id").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Media files
export const mediaFiles = pgTable("media_files", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  originalName: text("original_name").notNull(),
  type: text("type").notNull(), // image, video, audio, document
  mimeType: text("mime_type").notNull(),
  extension: text("extension").notNull(),
  fileSize: integer("file_size").notNull(),
  filePath: text("file_path").notNull(),
  thumbnailPath: text("thumbnail_path"),
  folderId: integer("folder_id"),
  tags: text("tags").array(), // 24 color-coded tags
  isStarred: boolean("is_starred").default(false),
  uploadedBy: integer("uploaded_by").notNull(),
  lastModifiedBy: integer("last_modified_by"),
  organizationUnitId: integer("organization_unit_id").notNull(),
  metadata: jsonb("metadata"), // dimensions, duration, etc.
  checksum: text("checksum"), // for duplicate detection
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Share links for files and folders
export const mediaShares = pgTable("media_shares", {
  id: serial("id").primaryKey(),
  resourceType: text("resource_type").notNull(), // file, folder
  resourceId: integer("resource_id").notNull(),
  shareToken: text("share_token").notNull().unique(),
  shareType: text("share_type").notNull(), // view, edit
  allowedEmails: text("allowed_emails").array(), // THACO staff emails
  expiresAt: timestamp("expires_at"),
  isPublicToThaco: boolean("is_public_to_thaco").default(false),
  createdBy: integer("created_by").notNull(),
  accessCount: integer("access_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Download history
export const mediaDownloads = pgTable("media_downloads", {
  id: serial("id").primaryKey(),
  fileId: integer("file_id").notNull(),
  downloadedBy: integer("downloaded_by").notNull(),
  downloadType: text("download_type").notNull(), // single, bulk
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  downloadedAt: timestamp("downloaded_at").defaultNow(),
});

// Media file versions (for document editing)
export const mediaVersions = pgTable("media_versions", {
  id: serial("id").primaryKey(),
  fileId: integer("file_id").notNull(),
  versionNumber: integer("version_number").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  changes: text("changes"), // description of changes
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for media tables
export const insertMediaFolderSchema = createInsertSchema(mediaFolders).omit({
  id: true,
  path: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMediaFileSchema = createInsertSchema(mediaFiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMediaShareSchema = createInsertSchema(mediaShares).omit({
  id: true,
  shareToken: true,
  accessCount: true,
  createdAt: true,
});

export const insertMediaDownloadSchema = createInsertSchema(mediaDownloads).omit({
  id: true,
  downloadedAt: true,
});

export const insertMediaVersionSchema = createInsertSchema(mediaVersions).omit({
  id: true,
  createdAt: true,
});

export const insertMediaPermissionSchema = createInsertSchema(mediaPermissions).omit({
  id: true,
  createdAt: true,
});

// Media types
export type MediaFolder = typeof mediaFolders.$inferSelect;
export type InsertMediaFolder = z.infer<typeof insertMediaFolderSchema>;
export type MediaFile = typeof mediaFiles.$inferSelect;
export type InsertMediaFile = z.infer<typeof insertMediaFileSchema>;
export type MediaShare = typeof mediaShares.$inferSelect;
export type InsertMediaShare = z.infer<typeof insertMediaShareSchema>;
export type MediaDownload = typeof mediaDownloads.$inferSelect;
export type InsertMediaDownload = z.infer<typeof insertMediaDownloadSchema>;
export type MediaVersion = typeof mediaVersions.$inferSelect;
export type InsertMediaVersion = z.infer<typeof insertMediaVersionSchema>;
export type MediaPermission = typeof mediaPermissions.$inferSelect;
export type InsertMediaPermission = z.infer<typeof insertMediaPermissionSchema>;

// Login schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginCredentials = z.infer<typeof loginSchema>;
