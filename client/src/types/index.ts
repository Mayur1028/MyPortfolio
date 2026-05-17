// src/types/index.ts
// Mirrors the Prisma schema — single source of truth for all frontend types

// ─────────────────────────────────────────────────────────────────
// API response wrapper
// Every backend response follows { success, data, error, count }
// ─────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string[]>;
  count?: number;
  message?: string;
}

// ─────────────────────────────────────────────────────────────────
// Project
// ─────────────────────────────────────────────────────────────────

export type ProjectCategory = "Web Apps" | "SaaS" | "Open Source" | "Mobile";

export interface Project {
  id: number;
  slug: string;
  title: string;
  description: string;
  longDescription: string | null;
  imageUrl: string | null;
  previewImages: string[];
  videoUrl: string | null;
  category: ProjectCategory;
  tags: string[];
  tech: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  stars: number;
  forks: number;
  featured: boolean;
  order: number;
  createdAt: string;
}

export type CreateProjectInput = Omit<Project, "id" | "slug" | "createdAt">;
export type UpdateProjectInput = Partial<CreateProjectInput>;

// ─────────────────────────────────────────────────────────────────
// Blog
// ─────────────────────────────────────────────────────────────────

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  sectionImages: string; // JSON: SectionImage[]
  category: string;
  tags: string[];
  readTime: string;
  authorName: string | null;
  authorTitle: string | null;
  authorAvatar: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  featured: boolean;
  published: boolean;
  publishedAt: string | null;
  views: number;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

export interface SectionImage {
  heading: string;
  imageUrl: string;
  caption?: string;
}

// ─────────────────────────────────────────────────────────────────
// Product
// ─────────────────────────────────────────────────────────────────

export type ProductCategory = "Templates" | "Source Code" | "SaaS";

export interface Product {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string | null;
  category: ProductCategory;
  price: number;
  originalPrice: number;
  badge: string | null;
  features: string[];
  techStack: string[];
  previewImages: string[];
  videoUrl: string | null;
  githubRepo: string | null;
  requirements: string[];
  supportedPlatforms: string[];
  demoUrl: string | null;
  docsUrl: string | null;
  version: string | null;
  lastUpdated: string | null;
  licenseType: string | null;
  rating: number;
  reviews: number;
  sales: number;
  popular: boolean;
  createdAt: string;
}

// ─────────────────────────────────────────────────────────────────
// Experience
// ─────────────────────────────────────────────────────────────────

export interface Experience {
  id: number;
  title: string;
  company: string;
  location: string;
  period: string;
  type: string;
  description: string;
  achievements: string[];
  technologies: string[];
  link: string | null;
  order: number;
}

// ─────────────────────────────────────────────────────────────────
// Education & Certifications
// ─────────────────────────────────────────────────────────────────

export interface Education {
  id: number;
  degree: string;
  school: string;
  location: string;
  period: string;
  gpa: string | null;
  description: string;
  achievements: string[];
  courses: string[];
  order: number;
}

export interface Certification {
  id: number;
  name: string;
  issuer: string;
  year: number;
  credentialId: string;
  url: string | null;
  order: number;
}

// ─────────────────────────────────────────────────────────────────
// Skills
// ─────────────────────────────────────────────────────────────────

export interface Skill {
  id: number;
  categoryId: number;
  name: string;
  level: number;
  order: number;
}

export interface SkillCategory {
  id: number;
  title: string;
  icon: string;
  colorKey: string;
  order: number;
  skills: Skill[];
}

export interface TechBadge {
  id: number;
  name: string;
  icon: string;
  color: string;
  order: number;
}

// ─────────────────────────────────────────────────────────────────
// Profile
// ─────────────────────────────────────────────────────────────────

export interface Profile {
  id: number;
  name: string;
  title: string;
  avatarUrl: string | null;
  resumeUrl: string | null;
  location: string;
  isAvailable: boolean;
  availability: string;
  heroBio: string;
  aboutBio: string;
  servicesText: string;
  aboutHighlights: string; // JSON string: Highlight[]
  email: string;
  phone: string | null;
  yearsExperience: number;
  projectsCompleted: number;
  happyClients: number;
  productsSold: number;
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  websiteUrl: string | null;
  showStore: boolean;
  showBlog: boolean;
  updatedAt: string;
}

export interface ProfileHighlight {
  icon: string;
  title: string;
  desc: string;
}

// ─────────────────────────────────────────────────────────────────
// Testimonial
// ─────────────────────────────────────────────────────────────────

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  avatarInitials: string;
  content: string;
  rating: number;
  project: string;
  order: number;
}

// ─────────────────────────────────────────────────────────────────
// Message (contact form)
// ─────────────────────────────────────────────────────────────────

export interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export type CreateMessageInput = Omit<Message, "id" | "read" | "createdAt">;

// ─────────────────────────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

// ─────────────────────────────────────────────────────────────────
// Orders / Payments  (Razorpay)
// ─────────────────────────────────────────────────────────────────

export type OrderStatus = "pending" | "paid" | "failed" | "refunded";

export interface Order {
  id: number;
  productId: number;
  productTitle: string;
  productSlug: string;
  buyerName: string;
  buyerEmail: string;
  buyerGithub: string;
  provider: string; // "razorpay"
  amount: number; // paise — e.g. 2200 = ₹22.00
  currency: string; // "inr"
  providerOrderId: string; // order_xxx  — set on creation
  providerPaymentId: string | null; // pay_xxx    — set by webhook on capture
  providerSignature: string | null; // HMAC sig   — set by webhook (audit)
  status: OrderStatus;
  receiptSent: boolean;
  githubInviteSent: boolean;
  createdAt: string;
  updatedAt: string;
}

// Payload sent by BuyModal to POST /api/payments/create-order
export interface CreateOrderPayload {
  productSlug: string;
  buyerName: string;
  buyerEmail: string;
  buyerGithub: string;
}

// Response from POST /api/payments/create-order
// Frontend passes these to new window.Razorpay({ ... }).open()
export interface CreateOrderResponse {
  orderId: string; // order_xxx — Razorpay order id
  amount: number; // paise
  currency: string; // "INR"
  keyId: string; // rzp_test_xxx — safe to expose, used by Razorpay Checkout
}
