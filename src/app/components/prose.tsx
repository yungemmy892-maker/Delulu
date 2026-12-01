import type { ReactNode } from "react";
// Safe renderer: builds React nodes only (never raw HTML). Colours and fonts are whitelisted.
const FONTS: Record<string, string> = { sans: "var(--f-sans), sans-serif", serif: "var(--f-serif), Georgia, serif", mono: "var(--f-mono), monospace" };
const TOKEN = /(\*\*[^*]+\*\*|_[^_]+_|\[\[[^\]|]+\|[^\]]+\]\]|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

function inline(text: string): ReactNode[] {
  return text.split(TOKEN).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) return <i key={i}>{inline(part.slice(1, -1))}</i>;
    const st = part.match(/^\[\[([^\]|]+)\|([^\]]+)\]\]$/);
    if (st) {
      const k = st[1].trim().toLowerCase();
      if (/^#[0-9a-f]{6}$/.test(k)) return <span key={i} style={{ color: k }}>{inline(st[2])}</span>;
      if (FONTS[k]) return <span key={i} style={{ fontFamily: FONTS[k] }}>{inline(st[2])}</span>;
      return st[2];
    }
    const ln = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (ln) return <a key={i} href={ln[2]} target="_blank" rel="noopener noreferrer">{ln[1]}</a>;
    return part;
  });
}

export function Prose({ text }: { text: string }) {
  const blocks = text.replace(/^(#{2,3} .*)$/gm, "\n\n$1\n\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        const im = b.match(/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/);
        // eslint-disable-next-line @next/next/no-img-element
        if (im) return <img key={i} src={im[2]} alt={im[1]} loading="lazy" />;
        if (b.startsWith("### ")) return <h3 key={i}>{inline(b.slice(4))}</h3>;
        if (b.startsWith("## ")) return <h2 key={i}>{inline(b.slice(3))}</h2>;
        const ls = b.split("\n");
        if (ls.every((l) => l.startsWith("> "))) return <blockquote key={i}>{inline(ls.map((l) => l.slice(2)).join("\n"))}</blockquote>;
        if (ls.every((l) => l.startsWith("- "))) return <ul key={i}>{ls.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        return <p key={i}>{inline(b)}</p>;
      })}
    </div>
  );
}
