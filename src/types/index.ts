// User Types
export interface UserInfo {
  id: string;
  username: string;
  phone: string;
  email: string;
  tutorName: string;
  tutorEmail: string;
}

export interface OrganizationInfo {
  name: string;
  email: string;
  phone: string;
}

export interface SessionConfig {
  user1: UserInfo;
  user2: UserInfo;
  organization: OrganizationInfo;
}

// Media Types
export type MediaType = 'image' | 'video' | 'audio';

export interface MediaAttachment {
  id: string;
  type: MediaType;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  duration?: number; // For audio/video
  thumbnail?: string; // For video
}

// Message Types
export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  status: MessageStatus;
  media?: MediaAttachment;
  isBlurred?: boolean;
  moderationResult?: ModerationResult;
}

export type MessageStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed';

// Moderation Types
export interface ModerationResult {
  isApproved: boolean;
  flaggedContent?: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  explanation?: string;
  legalWarning?: string;
  sanctions?: string[];
  therapyAdviceVictim?: string;
  therapyAdviceHarasser?: string;
}

export interface MessageLog {
  id: string;
  messageId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  content: string;
  timestamp: Date;
  status: 'approved' | 'flagged' | 'blocked';
  moderationResult?: ModerationResult;
  mediaType?: MediaType;
}

export interface ArchiveEntry {
  id: string;
  messageLog: MessageLog;
  flaggedWords: string[];
  explanation: string;
  sanctions: string[];
  therapyAdviceVictim: string;
  therapyAdviceHarasser: string;
  legalWarning: string;
  createdAt: Date;
}

// Blog Types
export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  author: string;
  publishedAt: Date;
  readTime: number;
  coverImage: string;
  tags: string[];
}

export type BlogCategory = 'api' | 'integration' | 'guide' | 'faq' | 'security' | 'updates';

// Team Types
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  linkedIn: string;
  avatar: string;
  bio: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

export interface SendMessageRequest {
  senderId: string;
  receiverId: string;
  content: string;
  media?: MediaAttachment;
}

export interface SendMessageResponse {
  messageId: string;
  status: MessageStatus;
  moderationResult?: ModerationResult;
}

// Form Validation Types
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormState<T> {
  data: T;
  errors: ValidationError[];
  isValid: boolean;
  isDirty: boolean;
}

// Contact Form
export interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}