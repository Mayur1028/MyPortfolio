import { v2 as cloudinary } from "cloudinary";
import multer from "multer";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export { cloudinary };

// ── Avatar: use CloudinaryStorage (images work fine) ──────────
import { CloudinaryStorage } from "multer-storage-cloudinary";

const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "portfolio/avatars",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
    transformation: [
      { width: 400, height: 400, crop: "fill", gravity: "face" },
    ],
    resource_type: "image",
  } as any,
});

export const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed for avatar"));
  },
});

// ── Resume: use memoryStorage — we'll stream manually in the controller ──
// multer-storage-cloudinary mangles raw PDFs; memory + upload_stream gives
// us full control and a clean secure URL with correct Content-Type.
export const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed for resume"));
  },
});

// ── Project Preview Images: up to 6, auto-resized ─────────────
const projectImageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "portfolio/projects",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [
      { width: 1280, height: 800, crop: "limit", quality: "auto" },
    ],
    resource_type: "image",
  } as any,
});

export const uploadProjectImage = multer({
  storage: projectImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per image
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed for project previews"));
  },
});

// ── Project Demo Video: memoryStorage → stream to Cloudinary ──
// We use memoryStorage so we can pass transformation options
// (auto quality, video codec) via upload_stream in the controller.
export const uploadProjectVideo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "video/x-msvideo",
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only mp4, webm, mov, avi files are allowed"));
  },
});
// ── Product Preview Images ─────────────────────────────────────
// Same as project images but in a separate folder
const productImageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "portfolio/products",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [
      { width: 1280, height: 800, crop: "limit", quality: "auto" },
    ],
    resource_type: "image",
  } as any,
});

export const uploadProductImage = multer({
  storage: productImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed for product previews"));
  },
});

// ── Product Demo Video ──────────────────────────────────────────
// memoryStorage → stream to Cloudinary in controller (same as project video)
export const uploadProductVideo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "video/x-msvideo",
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only mp4, webm, mov, avi files are allowed"));
  },
});

const blogImageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "portfolio/blog",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
    transformation: [
      { width: 1400, height: 900, crop: "limit", quality: "auto" },
    ],
    resource_type: "image",
  } as any,
});

export const uploadBlogImage = multer({
  storage: blogImageStorage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed for blog content"));
  },
});
