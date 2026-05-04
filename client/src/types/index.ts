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

export type CreateProjectInput = Omit<Project, "id" | "createdAt">;
export type UpdateProjectInput = Partial<CreateProjectInput>;

// ─────────────────────────────────────────────────────────────────
// Blog
// ─────────────────────────────────────────────────────────────────

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // Markdown
  coverImage: string | null; // Hero image
  sectionImages: string; // JSON: SectionImage[]
  category: string;
  tags: string[];
  readTime: string;
  authorName: string | null; // null = use Profile.name
  authorTitle: string | null; // null = use Profile.title
  authorAvatar: string | null; // null = use Profile.avatarUrl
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

// Section image shape (parsed from BlogPost.sectionImages)
export interface SectionImage {
  heading: string; // matches a ## heading in the content
  imageUrl: string;
  caption?: string;
}

// ─────────────────────────────────────────────────────────────────
// Product
// ─────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────
// Product
// ─────────────────────────────────────────────────────────────────

export type ProductCategory = "Templates" | "Source Code" | "SaaS";

export interface Product {
  id: number;
  slug: string;
  title: string;
  // ── description fields ──
  shortDescription: string; // ← ADD
  longDescription: string | null; // ← ADD (was missing, description → split into two)
  category: ProductCategory;
  price: number;
  originalPrice: number;
  badge: string | null;
  features: string[];
  // ── new array fields ──
  techStack: string[]; // ← ADD
  previewImages: string[]; // ← ADD
  requirements: string[]; // ← ADD
  supportedPlatforms: string[]; // ← ADD
  // ── metadata ──
  demoUrl: string | null; // ← ADD
  docsUrl: string | null; // ← ADD
  version: string | null; // ← ADD
  lastUpdated: string | null; // ← ADD
  licenseType: string | null; // ← ADD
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

// ── 1. src/types/index.ts — update SkillCategory ─────────────────────────────
//
// REPLACE the existing SkillCategory interface with:

export interface SkillCategory {
  id: number;
  title: string;
  icon: string;
  /** One of: indigo | cyan | emerald | orange | rose | violet | amber | teal
   *  Assigned by backend — determines gradient & accent color on frontend */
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
  // Identity
  name: string;
  title: string;
  avatarUrl: string | null;
  resumeUrl: string | null;
  location: string;
  isAvailable: boolean;
  availability: string;

  // Bio fields
  /** ≤ 160 chars — short punchy line shown under name/title in Hero */
  heroBio: string;
  /** ≤ 600 chars — 2-3 paragraph narrative for About section (use \n for breaks) */
  aboutBio: string;
  /** ≤ 120 chars — services/availability one-liner pill in About */
  servicesText: string;
  /** JSON string: Highlight[] — up to 4 cards in About section */
  aboutHighlights: string;

  // Contact
  email: string;
  phone: string | null;

  // Hero stats
  yearsExperience: number;
  projectsCompleted: number;
  happyClients: number;
  productsSold: number;

  // Social
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  websiteUrl: string | null;

  updatedAt: string;
}

// Highlight shape (parsed from Profile.aboutHighlights)
export interface ProfileHighlight {
  icon: string; // emoji, e.g. "🎯"
  title: string; // ≤ 32 chars
  desc: string; // ≤ 100 chars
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

// ─────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────
export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}
