// portfolio-backend/src/controllers/profile.controller.ts
import { Request, Response } from "express";
import prisma from "../lib/prisma";

// Default highlight cards stored as JSON in aboutHighlights
const DEFAULT_HIGHLIGHTS = JSON.stringify([
  {
    icon: "🎯",
    title: "Problem Solver",
    desc: "I love breaking down complex challenges into elegant, scalable solutions.",
  },
  {
    icon: "🚀",
    title: "Fast Delivery",
    desc: "Committed to shipping quality products on time, every time.",
  },
  {
    icon: "🤝",
    title: "Collaborative",
    desc: "I work closely with clients and teams to bring shared visions to life.",
  },
  {
    icon: "📈",
    title: "Growth Mindset",
    desc: "Continuously learning and staying ahead of industry trends.",
  },
]);

// ── GET /api/profile ──────────────────────────────────────────────
// Public — used by Hero, About, Footer, Chatbot
export async function getProfile(_req: Request, res: Response) {
  try {
    let profile = await prisma.profile.findFirst({ orderBy: { id: "asc" } });

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          name: "Your Name",
          title: "Full-Stack Developer & Freelancer",
          heroBio:
            "I build scalable web applications and explore cloud and automation to create efficient, real-world solutions.",
          aboutBio:
            "I’m a passionate Full-Stack Developer specializing in the MERN stack, focused on building scalable and user-friendly web applications. I enjoy turning ideas into real-world solutions, like my project BeNeutral, a carbon footprint calculator designed to promote sustainability. Alongside development, I’m actively exploring DevOps, cloud technologies, and system design to create reliable, production-ready systems. I’m driven by continuous learning, problem-solving, and building products that make a meaningful impact.",
          servicesText:
            "Open to freelance, full-time & long-term collaborations",
          aboutHighlights: DEFAULT_HIGHLIGHTS,
          location: "Your City, Country",
          email: "hello@example.com",
          availability: "Mon – Fri, 9am – 6pm",
          isAvailable: true,
          yearsExperience: 0,
          projectsCompleted: 0,
          happyClients: 0,
          productsSold: 0,
        },
      });
    }

    res.json({ success: true, data: profile });
  } catch (err) {
    console.error("[profile/get]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── PUT /api/profile ──────────────────────────────────────────────
// Protected (requireAuth) — admin only
export async function updateProfile(req: Request, res: Response) {
  try {
    const body = req.body as Record<string, unknown>;
    const { id, updatedAt, ...data } = body as {
      id?: unknown;
      updatedAt?: unknown;
      [key: string]: unknown;
    };
    void id;
    void updatedAt;

    // Coerce numeric fields (forms can send strings)
    for (const key of [
      "yearsExperience",
      "projectsCompleted",
      "happyClients",
      "productsSold",
    ] as const) {
      if (data[key] !== undefined) data[key] = Number(data[key]);
    }

    // Validate char limits — reject silently-truncated values
    const limits: Record<string, number> = {
      heroBio: 160,
      aboutBio: 600,
      servicesText: 120,
    };
    for (const [field, max] of Object.entries(limits)) {
      if (
        typeof data[field] === "string" &&
        (data[field] as string).length > max
      ) {
        res.status(400).json({
          success: false,
          error: `${field} exceeds ${max} character limit (got ${(data[field] as string).length})`,
        });
        return;
      }
    }

    // aboutHighlights must be valid JSON array
    if (data.aboutHighlights !== undefined) {
      try {
        const parsed = JSON.parse(data.aboutHighlights as string);
        if (!Array.isArray(parsed)) throw new Error("not an array");
      } catch {
        res.status(400).json({
          success: false,
          error: "aboutHighlights must be a valid JSON array",
        });
        return;
      }
    }

    let profile = await prisma.profile.findFirst({ orderBy: { id: "asc" } });

    if (profile) {
      profile = await prisma.profile.update({
        where: { id: profile.id },
        data,
      });
    } else {
      profile = await prisma.profile.create({
        data: data as Parameters<typeof prisma.profile.create>[0]["data"],
      });
    }

    res.json({ success: true, data: profile });
  } catch (err) {
    console.error("[profile/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
