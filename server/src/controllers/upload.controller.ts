import { Request, Response } from "express";
import { cloudinary } from "../lib/cloudinary";
import prisma from "../lib/prisma";
import axios from "axios";

// ── POST /api/upload/avatar ────────────────────────────────────
export async function uploadAvatar(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }

    // CloudinaryStorage sets .path = secure_url
    const fileUrl = (req.file as any).path; // Cloudinary URL

    // Delete old avatar from Cloudinary if it exists
    const profile = await prisma.profile.findFirst({ orderBy: { id: "asc" } });

    if (profile?.avatarUrl) {
      const oldPublicId = extractPublicId(profile.avatarUrl, "image");
      if (oldPublicId) {
        await cloudinary.uploader.destroy(oldPublicId).catch(() => {});
      }
    }

    res.json({ success: true, data: { url: fileUrl } });
  } catch (err) {
    console.error("[upload/avatar]", err);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
}

// ── POST /api/upload/resume ────────────────────────────────────
export async function uploadResume(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }

    const sanitizedName = req.file.originalname
      .replace(/\.pdf$/i, "")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .substring(0, 80);

    const uploadResult = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "portfolio/resumes",
            resource_type: "raw",
            public_id: sanitizedName,
            overwrite: true,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        )
        .end(req.file!.buffer);
    });

    // Store the raw Cloudinary URL — frontend never opens this directly
    const fileUrl: string = uploadResult.secure_url;

    const profile = await prisma.profile.findFirst({ orderBy: { id: "asc" } });
    if (profile?.resumeUrl) {
      const oldPublicId = extractPublicId(profile.resumeUrl, "raw");
      if (oldPublicId) {
        await cloudinary.uploader
          .destroy(oldPublicId, { resource_type: "raw" })
          .catch(() => {});
      }
    }

    // Single profile update (avoids overwriting multiple rows)
    // If no profile exists yet, return a clear 404.
    if (!profile) {
      res.status(404).json({ success: false, error: "Profile not found" });
      return;
    }

    await prisma.profile.update({
      where: { id: profile.id },
      data: { resumeUrl: fileUrl },
    });

    res.json({ success: true, data: { url: fileUrl } });
  } catch (err) {
    console.error("[upload/resume]", err);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
}

// ── GET /api/upload/resume/view ────────────────────────────────
// Proxies the PDF from Cloudinary with correct Content-Type header
// so browsers can render it inline instead of getting octet-stream
export async function viewResume(_req: Request, res: Response) {
  try {
    const profile = await prisma.profile.findFirst({ orderBy: { id: "asc" } });

    if (!profile?.resumeUrl) {
      res.status(404).json({ success: false, error: "No resume uploaded" });
      return;
    }

    const response = await axios.get(profile.resumeUrl, {
      responseType: "arraybuffer",
    });

    // Extract filename from URL for Content-Disposition
    const filename = profile.resumeUrl.split("/").pop() ?? "resume.pdf";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
    res.setHeader("Content-Length", response.data.byteLength);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    res.send(Buffer.from(response.data));
  } catch (err) {
    console.error("[upload/resume/view]", err);
    res.status(500).json({ success: false, error: "Failed to load resume" });
  }
}

// ── Helper: extract Cloudinary public_id from URL ─────────────
// e.g. https://res.cloudinary.com/demo/image/upload/v123/portfolio/avatars/abc.webp
//   → portfolio/avatars/abc
function extractPublicId(url: string, type: "image" | "raw"): string | null {
  try {
    // Strip fl_attachment flag if present before parsing
    const cleanUrl = url.replace("/fl_attachment/", "/");
    const marker = type === "raw" ? "/raw/upload/" : "/image/upload/";
    const afterUpload = cleanUrl.split(marker)[1];
    if (!afterUpload) return null;
    // Strip version segment (v1234567890/)
    const withoutVersion = afterUpload.replace(/^v\d+\//, "");
    // For raw (PDF), keep the extension — Cloudinary needs it for raw public_id
    // For images, strip the extension
    return type === "raw"
      ? withoutVersion
      : withoutVersion.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

// ── POST /api/upload/project-image ────────────────────────────
// Uploads a single project preview image, returns the Cloudinary URL.
// The frontend collects URLs and sends them as previewImages[] on
// project create/update — no direct DB write here.
export async function uploadProjectImage(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }
    const url = (req.file as any).path; // CloudinaryStorage sets .path = secure_url
    res.json({ success: true, data: { url } });
  } catch (err) {
    console.error("[upload/project-image]", err);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
}

// ── DELETE /api/upload/project-image ──────────────────────────
// Deletes a Cloudinary image by URL. Called when admin removes a
// preview image before saving the project form.
export async function deleteProjectImage(req: Request, res: Response) {
  try {
    const { url } = req.body as { url?: string };
    if (!url) {
      res.status(400).json({ success: false, error: "url is required" });
      return;
    }
    const publicId = extractPublicId(url, "image");
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
    res.json({ success: true });
  } catch (err) {
    console.error("[upload/project-image/delete]", err);
    res.status(500).json({ success: false, error: "Delete failed" });
  }
}

// ── POST /api/upload/project-video ────────────────────────────
// Streams the video buffer to Cloudinary with auto quality/codec.
// Returns the secure_url. Like resume, we use memoryStorage +
// upload_stream for full control over resource_type: "video".
export async function uploadProjectVideo(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }

    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "portfolio/project-videos",
            resource_type: "video",
            // Auto-transcode to mp4/h264 for broad browser support
            eager: [{ format: "mp4", quality: "auto" }],
            eager_async: true,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        )
        .end(req.file!.buffer);
    });

    res.json({ success: true, data: { url: result.secure_url } });
  } catch (err) {
    console.error("[upload/project-video]", err);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
}

// ── POST /api/upload/product-image ────────────────────────────
// Uploads a single product preview image, returns the Cloudinary URL.
// The admin UI collects URLs and sends them as previewImages[] on
// product create/update — no direct DB write here.
export async function uploadProductImage(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }
    const url = (req.file as any).path; // CloudinaryStorage sets .path = secure_url
    res.json({ success: true, data: { url } });
  } catch (err) {
    console.error("[upload/product-image]", err);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
}

// ── DELETE /api/upload/product-image ──────────────────────────
// Deletes a Cloudinary image by URL. Called when admin removes a
// preview image before saving the product form.
export async function deleteProductImage(req: Request, res: Response) {
  try {
    const { url } = req.body as { url?: string };
    if (!url) {
      res.status(400).json({ success: false, error: "url is required" });
      return;
    }
    const publicId = extractPublicId(url, "image");
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
    res.json({ success: true });
  } catch (err) {
    console.error("[upload/product-image/delete]", err);
    res.status(500).json({ success: false, error: "Delete failed" });
  }
}

// ── POST /api/upload/product-video ────────────────────────────
// Streams the video buffer to Cloudinary with auto quality/codec.
// Returns the secure_url. Uses memoryStorage + upload_stream for
// full control over resource_type: "video".
export async function uploadProductVideo(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }

    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "portfolio/product-videos",
            resource_type: "video",
            eager: [{ format: "mp4", quality: "auto" }],
            eager_async: true,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        )
        .end(req.file!.buffer);
    });

    res.json({ success: true, data: { url: result.secure_url } });
  } catch (err) {
    console.error("[upload/product-video]", err);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
}

// ── POST /api/upload/blog-image ────────────────────────────────
// Uploads a single blog content image, returns the Cloudinary URL.
// Used by the block editor in Admin Blog when the writer adds an image block.
export async function uploadBlogImage(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }
    const url = (req.file as any).path; // CloudinaryStorage sets .path = secure_url
    res.json({ success: true, data: { url } });
  } catch (err) {
    console.error("[upload/blog-image]", err);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
}

// ── DELETE /api/upload/blog-image ─────────────────────────────
// Deletes a Cloudinary image by URL. Called when admin removes an
// image block before saving.
export async function deleteBlogImage(req: Request, res: Response) {
  try {
    const { url } = req.body as { url?: string };
    if (!url) {
      res.status(400).json({ success: false, error: "url is required" });
      return;
    }
    const publicId = extractPublicId(url, "image"); // reuses the existing helper
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
    res.json({ success: true });
  } catch (err) {
    console.error("[upload/blog-image/delete]", err);
    res.status(500).json({ success: false, error: "Delete failed" });
  }
}
