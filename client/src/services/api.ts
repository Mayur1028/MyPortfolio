// src/services/api.ts
// All API calls go through this file — never fetch() directly in components

import axios from "axios";
import type {
  ApiResponse,
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  BlogPost,
  Product,
  Experience,
  Education,
  Certification,
  SkillCategory,
  TechBadge,
  Profile,
  Testimonial,
  Message,
  CreateMessageInput,
  LoginPayload,
  AuthResponse,
  Skill,
  Order,
  CreateOrderPayload,
  CreateOrderResponse,
} from "../types/index";

// ─────────────────────────────────────────────────────────────────
// Axios instance
// All requests automatically include the base URL from .env
// ─────────────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10_000,
});

// Attach JWT token to every request if it exists in localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global response error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired — clear and redirect to login
      localStorage.removeItem("admin_token");
      window.location.href = "/admin/login";
    }
    return Promise.reject(error);
  },
);

// ─────────────────────────────────────────────────────────────────
// Projects
// ─────────────────────────────────────────────────────────────────

export const projectsApi = {
  getAll: (params?: { category?: string; featured?: boolean }) =>
    api.get<ApiResponse<Project[]>>("/projects", { params }),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Project>>(`/projects/${slug}`),

  create: (data: CreateProjectInput) =>
    api.post<ApiResponse<Project>>("/projects", data),

  update: (id: number, data: UpdateProjectInput) =>
    api.put<ApiResponse<Project>>(`/projects/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/projects/${id}`),

  reorder: (ids: number[]) =>
    api.patch<ApiResponse<null>>("/projects/reorder", { ids }),
};

// ─────────────────────────────────────────────────────────────────
// Blog
// ─────────────────────────────────────────────────────────────────

export const blogApi = {
  getAll: (params?: { featured?: boolean; published?: boolean }) =>
    api.get<ApiResponse<BlogPost[]>>("/blog", { params }),

  getBySlug: (slug: string) => api.get<ApiResponse<BlogPost>>(`/blog/${slug}`),

  create: (data: Partial<BlogPost>) =>
    api.post<ApiResponse<BlogPost>>("/blog", data),

  update: (id: number, data: Partial<BlogPost>) =>
    api.put<ApiResponse<BlogPost>>(`/blog/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/blog/${id}`),

  like: (id: number) =>
    api.patch<ApiResponse<{ id: number; likes: number }>>(`/blog/${id}/like`),
};

// ─────────────────────────────────────────────────────────────────
// Products
// ─────────────────────────────────────────────────────────────────

export const productsApi = {
  getAll: (params?: { category?: string }) =>
    api.get<ApiResponse<Product[]>>("/products", { params }),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Product>>(`/products/${slug}`),

  create: (data: Partial<Product>) =>
    api.post<ApiResponse<Product>>("/products", data),

  update: (id: number, data: Partial<Product>) =>
    api.put<ApiResponse<Product>>(`/products/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/products/${id}`),
};

// ─────────────────────────────────────────────────────────────────
// Experience
// ─────────────────────────────────────────────────────────────────
export const experienceApi = {
  getAll: () => api.get<ApiResponse<Experience[]>>("/experience"),

  create: (data: Partial<Experience>) =>
    api.post<ApiResponse<Experience>>("/experience", data),

  update: (id: number, data: Partial<Experience>) =>
    api.put<ApiResponse<Experience>>(`/experience/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/experience/${id}`),

  // ✅ ADD THIS
  reorder: (ids: number[]) =>
    api.put<ApiResponse<null>>("/experience/reorder", { ids }),
};

// ─────────────────────────────────────────────────────────────────
// Education & Certifications
// ─────────────────────────────────────────────────────────────────

export const educationApi = {
  getAll: () => api.get<ApiResponse<Education[]>>("/education"),

  create: (data: Partial<Education>) =>
    api.post<ApiResponse<Education>>("/education", data),

  update: (id: number, data: Partial<Education>) =>
    api.put<ApiResponse<Education>>(`/education/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/education/${id}`),
};

export const certificationsApi = {
  getAll: () =>
    api.get<ApiResponse<Certification[]>>("/education/certifications"),

  create: (data: Partial<Certification>) =>
    api.post<ApiResponse<Certification>>("/education/certifications", data),

  update: (id: number, data: Partial<Certification>) =>
    api.put<ApiResponse<Certification>>(
      `/education/certifications/${id}`,
      data,
    ),

  delete: (id: number) =>
    api.delete<ApiResponse<null>>(`/education/certifications/${id}`),
};

// ─────────────────────────────────────────────────────────────────
// Skills
// ─────────────────────────────────────────────────────────────────

export const skillsApi = {
  // ── Public ──────────────────────────────────────────────────────────────
  getCategories: () => api.get<ApiResponse<SkillCategory[]>>("/skills"),

  getTechBadges: () => api.get<ApiResponse<TechBadge[]>>("/skills/badges"),

  // ── Admin — categories ───────────────────────────────────────────────────
  createCategory: (data: { title: string; icon?: string }) =>
    api.post<ApiResponse<SkillCategory>>("/skills/categories", data),

  updateCategory: (
    id: number,
    data: { title?: string; icon?: string; order?: number },
  ) => api.put<ApiResponse<SkillCategory>>(`/skills/categories/${id}`, data),

  deleteCategory: (id: number) =>
    api.delete<ApiResponse<null>>(`/skills/categories/${id}`),

  // ── Admin — pool ─────────────────────────────────────────────────────────
  getPool: () => api.get<ApiResponse<Skill[]>>("/skills/pool"),

  addToPool: (name: string) =>
    api.post<ApiResponse<Skill>>("/skills/pool", { name }),

  assignSkill: (data: { skillId: number; categoryId: number; level: number }) =>
    api.post<ApiResponse<Skill>>("/skills/assign", data),

  unassignSkill: (id: number) =>
    api.patch<ApiResponse<Skill>>(`/skills/${id}/unassign`),

  // ── Admin — individual skills ────────────────────────────────────────────
  updateSkill: (
    id: number,
    data: {
      name?: string;
      level?: number;
      order?: number;
      categoryId?: number;
    },
  ) => api.put<ApiResponse<Skill>>(`/skills/${id}`, data),

  deleteSkill: (id: number) => api.delete<ApiResponse<null>>(`/skills/${id}`),
};

// ─────────────────────────────────────────────────────────────────
// Profile
// ─────────────────────────────────────────────────────────────────

export const profileApi = {
  get: () => api.get<ApiResponse<Profile>>("/profile"),

  update: (data: Partial<Profile>) =>
    api.put<ApiResponse<Profile>>("/profile", data),
};

// ─────────────────────────────────────────────────────────────────
// Testimonials
// ─────────────────────────────────────────────────────────────────

export const testimonialsApi = {
  getAll: () => api.get<ApiResponse<Testimonial[]>>("/testimonials"),

  create: (data: Partial<Testimonial>) =>
    api.post<ApiResponse<Testimonial>>("/testimonials", data),

  update: (id: number, data: Partial<Testimonial>) =>
    api.put<ApiResponse<Testimonial>>(`/testimonials/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/testimonials/${id}`),
};

// ─────────────────────────────────────────────────────────────────
// Messages (contact form)
// ─────────────────────────────────────────────────────────────────

export const messagesApi = {
  send: (data: CreateMessageInput) =>
    api.post<ApiResponse<Message>>("/messages", data),

  // Admin only
  getAll: () => api.get<ApiResponse<Message[]>>("/messages"),

  markRead: (id: number) =>
    api.patch<ApiResponse<Message>>(`/messages/${id}/read`),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/messages/${id}`),
};

export const authApi = {
  /** POST /api/auth/login  →  { token } */
  login: (data: LoginPayload) =>
    api.post<ApiResponse<AuthResponse>>("/auth/login", data),

  /** GET /api/auth/me  →  { id, email, createdAt } — validates stored token */
  me: () => api.get<ApiResponse<{ id: number; email: string }>>("/auth/me"),
};

export const subscriberApi = {
  subscribe: (email: string) =>
    api.post<ApiResponse<{ id: number; email: string }>>("/subscribes", {
      email,
    }),
  unsubscribe: (email: string) =>
    api.delete("/subscribes/unsubscribe", { params: { email } }),
};

// ─────────────────────────────────────────────────────────────────
// Upload (Cloudinary via backend)
// ─────────────────────────────────────────────────────────────────
export const uploadApi = {
  // ...existing avatar, resume, projectImage, projectVideo...
  avatar: (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    return api.post<ApiResponse<{ url: string }>>("/upload/avatar", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  resume: (file: File) => {
    const form = new FormData();
    form.append("resume", file);
    return api.post<ApiResponse<{ url: string }>>("/upload/resume", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  projectImage: (file: File) => {
    const form = new FormData();
    form.append("image", file);
    return api.post<ApiResponse<{ url: string }>>(
      "/upload/project-image",
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
  },

  deleteProjectImage: (url: string) =>
    api.delete<ApiResponse<null>>("/upload/project-image", { data: { url } }),

  projectVideo: (file: File, onProgress?: (pct: number) => void) => {
    const form = new FormData();
    form.append("video", file);
    return api.post<ApiResponse<{ url: string }>>(
      "/upload/project-video",
      form,
      {
        headers: { "Content-Type": "multipart/form-data" },
        // Videos can be large — report upload progress so the UI can show a bar
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
        // Override the global 10s timeout — video uploads take longer
        timeout: 5 * 60 * 1000, // 5 minutes
      },
    );
  },
  // ── Product media ────────────────────────────────────────────
  productImage: (file: File) => {
    const form = new FormData();
    form.append("image", file);
    return api.post<ApiResponse<{ url: string }>>(
      "/upload/product-image",
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
  },

  deleteProductImage: (url: string) =>
    api.delete<ApiResponse<null>>("/upload/product-image", { data: { url } }),

  productVideo: (file: File, onProgress?: (pct: number) => void) => {
    const form = new FormData();
    form.append("video", file);
    return api.post<ApiResponse<{ url: string }>>(
      "/upload/product-video",
      form,
      {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
        timeout: 5 * 60 * 1000, // 5 minutes for large videos
      },
    );
  },
};

export const paymentsApi = {
  /**
   * Creates a Stripe PaymentIntent on the backend.
   * Returns a clientSecret to initialise Stripe Elements on the frontend.
   */
  createOrder: (data: CreateOrderPayload) =>
    api.post<ApiResponse<CreateOrderResponse>>("/payments/create-order", data),

  /** Admin: list all orders newest-first */
  getOrders: () => api.get<ApiResponse<Order[]>>("/payments/orders"),

  /** Admin: single order detail */
  getOrder: (id: number) =>
    api.get<ApiResponse<Order>>(`/payments/orders/${id}`),
};

export default api;
