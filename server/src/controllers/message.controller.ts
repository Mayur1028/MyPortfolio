import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";

const prisma = new PrismaClient();
// Set these in your .env:
//   SMTP_HOST=smtp.gmail.com
//   SMTP_PORT=587
//   SMTP_USER=your@gmail.com
//   SMTP_PASS=your-app-password        (Gmail App Password, not account password)
//   SMTP_FROM="Your Name <your@gmail.com>"

// ─── Mail Transporter ─────────────────────────────
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// ─── CREATE MESSAGE (Public) ─────────────────────
export const createMessage = async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res
        .status(400)
        .json({ success: false, error: "All fields required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, error: "Invalid email" });
    }

    const saved = await prisma.message.create({
      data: { name, email, subject, message },
    });

    // Notify admin
    if (process.env.SMTP_USER && process.env.NOTIFY_EMAIL) {
      try {
        const transporter = createTransporter();
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: process.env.NOTIFY_EMAIL,
          subject: `New message from ${name}`,
          html: `<p>${message}</p>`,
        });
      } catch (err) {
        console.error("Mail error:", err);
      }
    }

    return res.status(201).json({ success: true, data: saved });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to save message" });
  }
};

// ─── GET ALL MESSAGES ────────────────────────────
export const getMessages = async (_req: Request, res: Response) => {
  try {
    const messages = await prisma.message.findMany({
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, data: messages });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Fetch failed" });
  }
};

// ─── MARK AS READ ───────────────────────────────
export const markAsRead = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const updated = await prisma.message.update({
      where: { id },
      data: { read: true },
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Update failed" });
  }
};

// ─── REPLY MESSAGE ──────────────────────────────
export const replyMessage = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { replyBody } = req.body;

    if (!replyBody) {
      return res.status(400).json({ success: false, error: "Reply required" });
    }

    const original = await prisma.message.findUnique({ where: { id } });
    if (!original) {
      return res.status(404).json({ success: false, error: "Not found" });
    }

    const transporter = createTransporter();

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: original.email,
      subject: `Re: ${original.subject}`,
      html: `<p>${replyBody}</p>`,
    });

    await prisma.message.update({
      where: { id },
      data: { read: true },
    });

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Reply failed" });
  }
};

// ─── DELETE MESSAGE ─────────────────────────────
export const deleteMessage = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    await prisma.message.delete({ where: { id } });

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Delete failed" });
  }
};
