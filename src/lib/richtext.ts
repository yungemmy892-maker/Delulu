import "server-only";
import sanitizeHtml from "sanitize-html";

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s,.%]+\)|[a-z]{3,20})$/i;
const SAFE = /^[\w\s#.,()%'"-]+$/;
const base: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "div", "span", "h2", "h3", "strong", "b", "em", "i", "u", "s", "strike", "ul", "ol", "li", "blockquote", "a", "img", "hr"],
  allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height"], "*": ["style"] },
  allowedSchemes: ["http", "https", "mailto"], allowedSchemesByTag: { img: ["http", "https"] }, allowProtocolRelative: false,
  allowedStyles: { "*": {
    color: [COLOR], "background-color": [COLOR], "font-family": [/^[\w\s,'"-]+$/], "font-size": [/^\d+(\.\d+)?(px|pt|em|rem|%)$/],
    "font-weight": [/^(bold|normal|[1-9]00)$/], "font-style": [/^(italic|normal)$/], "text-decoration": [/^(underline|line-through|none)( (underline|line-through))*$/],
    "text-align": [/^(left|right|center|justify)$/], margin: [SAFE], "padding-left": [SAFE], "border-left": [SAFE], "max-width": [SAFE], height: [SAFE], "border-radius": [SAFE], display: [SAFE],
  } },
};
/** Blog HTML: only a safe set of tags/styles survives. Runs on save AND on render. */
export const sanitizeBlog = (html: string) => sanitizeHtml(html, { ...base, transformTags: { a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }) } });

const m = (extra: string) => (tag: string, a: sanitizeHtml.Attributes) => ({ tagName: tag, attribs: { ...a, style: `${extra};${a.style || ""}` } });
/** Email HTML: same whitelist, plus inline styles because email apps ignore stylesheets. */
export const sanitizeEmail = (html: string) => sanitizeHtml(html, { ...base, transformTags: {
  p: m("margin:0 0 16px"), h2: m("font-size:24px;margin:24px 0 8px"), h3: m("font-size:19px;margin:20px 0 6px"),
  ul: m("padding-left:22px;margin:0 0 16px"), ol: m("padding-left:22px;margin:0 0 16px"),
  blockquote: m("margin:18px 0;padding-left:16px;border-left:4px solid #6b3cff"), img: m("max-width:100%;height:auto;border-radius:12px;display:block;margin:16px 0"),
  a: (tag: string, a: sanitizeHtml.Attributes) => ({ tagName: "a", attribs: { ...a, target: "_blank", rel: "noopener noreferrer", style: `color:#6b3cff;font-weight:bold;${a.style || ""}` } }),
} });
