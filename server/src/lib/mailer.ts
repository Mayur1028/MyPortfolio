// portfolio-backend/src/lib/mailer.ts
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const SITE_URL = process.env.SITE_URL ?? "https://yoursite.com";
const SITE_NAME = process.env.SITE_NAME ?? "Dev Portfolio";
const FROM = `"${SITE_NAME}" <${process.env.SMTP_USER}>`;

export function welcomeHtml(email: string) {
  return card(`
    <h2 style="color:#fff;font-size:22px;margin:0 0 8px;">👋 Welcome aboard!</h2>
    <p style="color:#94a3b8;line-height:1.6;margin:0 0 12px;">
      Thanks for subscribing to <strong style="color:#a5b4fc;">${SITE_NAME}</strong>.
      You'll be the first to know when new articles, projects, and products drop.
    </p>
    <p style="color:#94a3b8;line-height:1.6;margin:0 0 24px;">
      In the meantime, feel free to explore what's already out there.
    </p>
    ${ctaButton(`${SITE_URL}`, "Visit the Site →")}
    ${unsubFooter(email)}
  `);
}

// ── core send ─────────────────────────────────────────────────────────────────

export async function sendMail(to: string, subject: string, html: string) {
  return transporter.sendMail({ from: FROM, to, subject, html });
}

// ── broadcast: fetches active subscribers and sends in batches ─────────────────

export async function broadcast(
  subject: string,
  buildHtml: (email: string) => string,
) {
  // Import here to avoid circular dep issues
  const { default: prisma } = await import("./prisma");
  const subscribers = await prisma.subscriber.findMany({
    where: { active: true },
  });
  if (!subscribers.length) return;

  const BATCH = 50;
  for (let i = 0; i < subscribers.length; i += BATCH) {
    await Promise.allSettled(
      subscribers
        .slice(i, i + BATCH)
        .map((s) => sendMail(s.email, subject, buildHtml(s.email))),
    );
  }
}

// ── unsubscribe footer snippet ─────────────────────────────────────────────────

function unsubFooter(email: string) {
  const encoded = encodeURIComponent(email);
  return `
    <hr style="border:none;border-top:1px solid #1e293b;margin:32px 0 16px;"/>
    <p style="color:#475569;font-size:12px;font-family:sans-serif;">
      You're receiving this because you subscribed at
      <a href="${SITE_URL}" style="color:#6366f1;">${SITE_URL}</a>.<br/>
      <a href="${SITE_URL}/unsubscribe?email=${encoded}" style="color:#6366f1;">Unsubscribe</a>
    </p>`;
}

// ── shared wrapper ─────────────────────────────────────────────────────────────

function card(inner: string) {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:32px 24px;
                background:#0f0f1a;color:#e2e8f0;border-radius:12px;">
      <div style="margin-bottom:24px;">
        <span style="font-size:20px;font-weight:700;color:#a5b4fc;">${SITE_NAME}</span>
      </div>
      ${inner}
    </div>`;
}

function ctaButton(href: string, label: string) {
  return `
    <a href="${href}"
       style="display:inline-block;padding:12px 24px;
              background:linear-gradient(135deg,#6366f1,#06b6d4);
              color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">
      ${label}
    </a>`;
}

// ── email template builders ────────────────────────────────────────────────────

export function blogHtml(
  post: { title: string; excerpt: string; slug: string },
  subscriberEmail: string,
) {
  return card(`
    <h2 style="color:#fff;font-size:22px;margin:0 0 8px;">📝 New Blog Post</h2>
    <h3 style="color:#a5b4fc;font-size:18px;margin:0 0 12px;">${post.title}</h3>
    <p style="color:#94a3b8;line-height:1.6;margin:0 0 24px;">${post.excerpt}</p>
    ${ctaButton(`${SITE_URL}/blog/${post.slug}`, "Read Article →")}
    ${unsubFooter(subscriberEmail)}
  `);
}

export function projectHtml(
  project: { title: string; description: string; slug: string },
  subscriberEmail: string,
) {
  return card(`
    <h2 style="color:#fff;font-size:22px;margin:0 0 8px;">🚀 New Project Added</h2>
    <h3 style="color:#a5b4fc;font-size:18px;margin:0 0 12px;">${project.title}</h3>
    <p style="color:#94a3b8;line-height:1.6;margin:0 0 24px;">${project.description}</p>
    ${ctaButton(`${SITE_URL}/projects/${project.slug}`, "View Project →")}
    ${unsubFooter(subscriberEmail)}
  `);
}

export function productHtml(
  product: {
    title: string;
    shortDescription: string;
    slug: string;
    price: number;
  },
  subscriberEmail: string,
) {
  return card(`
    <h2 style="color:#fff;font-size:22px;margin:0 0 8px;">🛍️ New Product Available</h2>
    <h3 style="color:#a5b4fc;font-size:18px;margin:0 0 12px;">${product.title}</h3>
    <p style="color:#94a3b8;line-height:1.6;margin:0 0 8px;">${product.shortDescription}</p>
    <p style="color:#22c55e;font-weight:700;font-size:20px;margin:0 0 24px;">$${product.price}</p>
    ${ctaButton(`${SITE_URL}/store/${product.slug}`, "View Product →")}
    ${unsubFooter(subscriberEmail)}
  `);
}

// ─────────────────────────────────────────────────────────────────
// Receipt email — sent immediately after payment succeeds
// ─────────────────────────────────────────────────────────────────

export function receiptHtml(order: {
  id: number;
  buyerName: string;
  productTitle: string;
  amount: number; // in cents
  providerPaymentId: string | null;
  createdAt: Date | string;
}): string {
  const dollars = `$${(order.amount / 100).toFixed(2)}`;
  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `
  <div style="font-family:sans-serif;max-width:540px;margin:0 auto;padding:32px;
              background:#0f172a;color:#e2e8f0;border-radius:12px;">
 
    <h2 style="color:#818cf8;margin-top:0;margin-bottom:4px;">Payment Receipt</h2>
    <p style="color:#94a3b8;margin-top:0;">
      Thank you for your purchase, ${order.buyerName}!
    </p>
 
    <hr style="border:none;border-top:1px solid #1e293b;margin:24px 0;"/>
 
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr>
        <td style="color:#94a3b8;padding:7px 0;">Order ID</td>
        <td style="text-align:right;font-weight:600;">#${order.id}</td>
      </tr>
      <tr>
        <td style="color:#94a3b8;padding:7px 0;">Product</td>
        <td style="text-align:right;font-weight:600;">${order.productTitle}</td>
      </tr>
      <tr>
        <td style="color:#94a3b8;padding:7px 0;">Amount Paid</td>
        <td style="text-align:right;font-weight:700;color:#34d399;">${dollars}</td>
      </tr>
      <tr>
        <td style="color:#94a3b8;padding:7px 0;">Payment ID</td>
        <td style="text-align:right;font-size:12px;color:#64748b;">
          ${order.providerPaymentId ?? "—"}
        </td>
      </tr>
      <tr>
        <td style="color:#94a3b8;padding:7px 0;">Date</td>
        <td style="text-align:right;">${date}</td>
      </tr>
    </table>
 
    <hr style="border:none;border-top:1px solid #1e293b;margin:24px 0;"/>
 
    <p style="font-size:13px;color:#64748b;margin:0;">
      A GitHub collaboration invite has been sent to your account separately.
      Check your GitHub notifications to accept it.
    </p>
  </div>`;
}

// ─────────────────────────────────────────────────────────────────
// GitHub delivery email — sent after collaborator invite is dispatched
// ─────────────────────────────────────────────────────────────────

export function githubDeliveryHtml(p: {
  buyerName: string;
  productTitle: string;
  buyerGithub: string;
  repoUrl: string;
}): string {
  return `
  <div style="font-family:sans-serif;max-width:540px;margin:0 auto;padding:32px;
              background:#0f172a;color:#e2e8f0;border-radius:12px;">
 
    <h2 style="color:#34d399;margin-top:0;margin-bottom:4px;">
      Your purchase is ready 🎉
    </h2>
    <p style="color:#94a3b8;margin-top:0;">
      Hi ${p.buyerName}, here's how to access
      <strong style="color:#e2e8f0;">${p.productTitle}</strong>.
    </p>
 
    <hr style="border:none;border-top:1px solid #1e293b;margin:24px 0;"/>
 
    <ol style="color:#cbd5e1;font-size:14px;line-height:2.4;padding-left:20px;margin:0;">
      <li>
        Open your GitHub notifications — a collaborator invite was sent to
        <strong style="color:#e2e8f0;">@${p.buyerGithub}</strong>.
      </li>
      <li>Accept the invite (expires in 7 days).</li>
      <li>
        Visit your private repository:<br/>
        <a href="${p.repoUrl}"
           style="color:#818cf8;word-break:break-all;">${p.repoUrl}</a>
      </li>
      <li>Clone or download the source code.</li>
    </ol>
 
    <hr style="border:none;border-top:1px solid #1e293b;margin:24px 0;"/>
 
    <p style="font-size:13px;color:#64748b;margin:0;">
      Reply to this email if you have any trouble accessing the repo.
      Enjoy the product!
    </p>
  </div>`;
}
