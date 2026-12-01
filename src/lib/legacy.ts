const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c as "&"]);
/** Converts old plain-text posts (## headings, blank-line paragraphs) into editor HTML. */
export function legacyToHtml(text: string) {
  return text.replace(/^(#{2,3} .*)$/gm, "\n\n$1\n\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
    .map((b) => b.startsWith("### ") ? `<h3>${esc(b.slice(4))}</h3>` : b.startsWith("## ") ? `<h2>${esc(b.slice(3))}</h2>` : `<p>${esc(b).replace(/\n/g, "<br>")}</p>`).join("");
}
export const stripTags = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
