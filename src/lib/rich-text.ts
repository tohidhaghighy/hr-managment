import "server-only";
import sanitizeHtml from "sanitize-html";

/** The only markup the editor can produce and the site will ever render. */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "strong", "b", "em", "i", "u", "s",
    "h2", "h3", "ul", "ol", "li", "blockquote", "a", "hr",
  ],
  allowedAttributes: { a: ["href", "target", "rel"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      target: "_blank",
      rel: "noopener noreferrer nofollow",
    }),
  },
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const LOOKS_LIKE_HTML = /<\/?(p|ul|ol|li|h2|h3|br|strong|em|blockquote)\b/i;
const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/;

/**
 * Editor HTML is returned as is; plain text (older entries, sample data) is
 * converted: blank lines split paragraphs, lines starting with "-" are bullets.
 */
export function toHtml(source: string) {
  if (!source.trim() || LOOKS_LIKE_HTML.test(source)) return source;

  const blocks: string[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push(`<p>${paragraph.join("<br>")}</p>`);
    if (list.length)
      blocks.push(`<ul>${list.map((item) => `<li><p>${item}</p></li>`).join("")}</ul>`);
    paragraph = [];
    list = [];
  };

  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
    } else if (BULLET.test(line)) {
      if (paragraph.length) flush();
      list.push(escapeHtml(line.replace(BULLET, "")));
    } else {
      if (list.length) flush();
      paragraph.push(escapeHtml(line));
    }
  }
  flush();
  return blocks.join("");
}

/** Safe HTML for storing and for rendering. */
export function sanitizeRich(source: string) {
  const html = sanitizeHtml(toHtml(source), OPTIONS).trim();
  // An editor that was only clicked into yields "<p></p>": treat as empty.
  return plainText(html) ? html : "";
}

/** Text content only, e.g. for length checks and meta descriptions. */
export function plainText(html: string) {
  return sanitizeHtml(html.replace(/<\/(p|li|h2|h3|blockquote)>|<br\s*\/?>/gi, " "), {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
