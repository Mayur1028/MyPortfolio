export type SeoMeta = {
  title?: string;
  description?: string;
  image?: string; // absolute URL preferred
  url?: string; // absolute URL
  type?: string; // og:type
  locale?: string;
};

const DEFAULTS = {
  title: "MayursDev",
  description:
    "Software developer portfolio — projects, tutorials, and insights.",
  type: "website",
  locale: "en_US",
  image: "https://mayursdev.online/social-preview.jpg",
};

function ensureAbsoluteUrl(u: string): string {
  if (!u) return u;
  if (/^https?:\/\//i.test(u)) return u;
  // fallback: if running locally, still return something usable
  const base = window.location.origin;
  if (u.startsWith("/")) return `${base}${u}`;
  return `${base}/${u}`;
}

function upsertTag(selector: string, createTag: () => HTMLElement) {
  const existing = document.head.querySelector(selector) as HTMLElement | null;
  if (existing) return existing;
  const tag = createTag();
  document.head.appendChild(tag);
  return tag;
}

export function setSeo(meta: SeoMeta) {
  const title = meta.title ?? DEFAULTS.title;
  const description = meta.description ?? DEFAULTS.description;
  const type = meta.type ?? DEFAULTS.type;
  const locale = meta.locale ?? DEFAULTS.locale;

  const url = ensureAbsoluteUrl(meta.url ?? window.location.href);
  const image = meta.image ? ensureAbsoluteUrl(meta.image) : DEFAULTS.image;

  // Title
  document.title = title;

  // Description
  upsertTag('meta[name="description"]', () => {
    const el = document.createElement("meta");
    el.setAttribute("name", "description");
    return el;
  }).setAttribute("content", description);

  // Canonical
  upsertTag('link[rel="canonical"]', () => {
    const el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    return el;
  }).setAttribute("href", url);

  // OpenGraph
  const og: Array<[string, string]> = [
    ["og:title", title],
    ["og:description", description],
    ["og:type", type],
    ["og:locale", locale],
    ["og:url", url],
    ["og:image", image],
  ];

  for (const [property, content] of og) {
    upsertTag(`meta[property="${property}"]`, () => {
      const el = document.createElement("meta");
      el.setAttribute("property", property);
      return el;
    }).setAttribute("content", content);
  }

  // Twitter
  const twitter: Array<[string, string]> = [
    ["twitter:card", "summary_large_image"],
    ["twitter:title", title],
    ["twitter:description", description],
    ["twitter:image", image],
    ["twitter:url", url],
  ];

  for (const [name, content] of twitter) {
    upsertTag(`meta[name="${name}"]`, () => {
      const el = document.createElement("meta");
      el.setAttribute("name", name);
      return el;
    }).setAttribute("content", content);
  }
}
