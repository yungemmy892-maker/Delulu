"use client";
import { useEffect, useRef, useState } from "react";

const FONTS: [string, string][] = [["Default", "inherit"], ["Arial", "Arial, Helvetica, sans-serif"], ["Georgia", "Georgia, serif"], ["Times New Roman", "'Times New Roman', Times, serif"], ["Verdana", "Verdana, Geneva, sans-serif"], ["Trebuchet MS", "'Trebuchet MS', sans-serif"], ["Courier New", "'Courier New', monospace"]];
const SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48];
const TEXT = ["#120d22", "#6f6a80", "#c4264b", "#d97706", "#eab308", "#0f8a5f", "#0284c7", "#6b3cff", "#c026d3", "#ffffff"];
const HIGH = ["#fff3a3", "#cbff4d", "#bfe3ff", "#ffd3dc", "#e3dcff", "#ffe0b3", "#ffffff"];

const Al = ({ a }: { a: "left" | "center" | "right" | "justify" }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    {[18, 12, 18, 10].map((w, i) => { const x = a === "left" || a === "justify" ? 3 : a === "center" ? (24 - w) / 2 : 21 - w, ww = a === "justify" ? 18 : w; return <path key={i} d={`M${x} ${5 + i * 5}h${ww}`} />; })}
  </svg>
);

/** Word-style visual editor. Select text, then use the toolbar (font, size, colour, bold, italic, alignment…). Stores clean HTML. */
export function RichEditor({ value, onChange, tokens = [], minHeight = 380 }: { value: string; onChange: (html: string) => void; tokens?: string[]; minHeight?: number }) {
  const ed = useRef<HTMLDivElement>(null), saved = useRef<Range | null>(null), file = useRef<HTMLInputElement>(null);
  const [fmt, setFmt] = useState({ b: false, i: false, u: false, s: false });
  const [pop, setPop] = useState<"" | "fore" | "back">("");
  const [custom, setCustom] = useState("#6b3cff");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (ed.current) { ed.current.innerHTML = value; document.execCommand("defaultParagraphSeparator", false, "p"); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const h = () => {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && ed.current?.contains(sel.anchorNode)) {
        saved.current = sel.getRangeAt(0).cloneRange();
        setFmt({ b: document.queryCommandState("bold"), i: document.queryCommandState("italic"), u: document.queryCommandState("underline"), s: document.queryCommandState("strikeThrough") });
      }
    };
    document.addEventListener("selectionchange", h); return () => document.removeEventListener("selectionchange", h);
  }, []);

  const emit = () => onChange(ed.current?.innerHTML || "");
  const remember = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && ed.current?.contains(selection.anchorNode)) saved.current = selection.getRangeAt(0).cloneRange();
  };
  const restore = () => {
    ed.current?.focus();
    const selection = window.getSelection();
    if (saved.current && selection && ed.current?.contains(saved.current.commonAncestorContainer)) {
      selection.removeAllRanges(); selection.addRange(saved.current);
    }
  };
  const sync = () => {
    remember();
    setFmt({ b: document.queryCommandState("bold"), i: document.queryCommandState("italic"), u: document.queryCommandState("underline"), s: document.queryCommandState("strikeThrough") });
    emit();
  };
  const run = (cmd: string, val?: string, css = true) => { restore(); document.execCommand("styleWithCSS", false, css ? "true" : "false"); document.execCommand(cmd, false, val); setPop(""); sync(); };
  const size = (px: number) => { // execCommand only knows 7 sizes, so use the largest as a marker and swap in the real pixel size
    run("fontSize", "7", false);
    ed.current?.querySelectorAll('font[size="7"]').forEach((f) => { const s = document.createElement("span"); s.style.fontSize = `${px}px`; while (f.firstChild) s.appendChild(f.firstChild); f.replaceWith(s); });
    sync();
  };
  const block = (tag: string) => run("formatBlock", `<${tag}>`);
  const link = () => {
    const u = prompt("Link address (https://…)"); if (!u || !/^(https?:\/\/|mailto:)/.test(u)) return;
    restore(); const sel = window.getSelection(), safe = u.replace(/["<>&]/g, "");
    if (sel && sel.isCollapsed) document.execCommand("insertHTML", false, `<a href="${safe}">${safe}</a>`); else document.execCommand("createLink", false, safe);
    sync();
  };
  const imageUrl = () => { const u = prompt("Picture address (a public https:// link)"); if (u && /^https?:\/\//.test(u)) run("insertImage", u); };
  async function upload(f: File) {
    setBusy(true); const fd = new FormData(); fd.append("file", f);
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd }).catch(() => null), d = await r?.json().catch(() => ({}));
    setBusy(false); if (!r || !r.ok) return alert(d?.message || "Upload failed. Check your connection and try again.");
    run("insertImage", d.url);
  }
  const B = ({ t, on, act, children }: { t: string; on?: boolean; act: () => void; children: React.ReactNode }) => <button type="button" title={t} aria-label={t} className={on ? "on" : ""} onPointerDown={(e) => { e.preventDefault(); remember(); }} onClick={act}>{children}</button>;

  return (
    <div className="rte" style={{ ["--mh" as string]: `${minHeight}px` }}>
      <div className="rte-bar" role="toolbar" aria-label="Formatting">
        <B t="Undo" act={() => run("undo")}>↶</B><B t="Redo" act={() => run("redo")}>↷</B><span className="sep" />
        <select aria-label="Paragraph style" defaultValue="" onChange={(e) => { if (e.target.value) block(e.target.value); e.target.value = ""; }}><option value="" disabled>Style</option><option value="p">Normal</option><option value="h2">Heading</option><option value="h3">Subheading</option><option value="blockquote">Quote</option></select>
        <select aria-label="Font" defaultValue="" className="w-font" onChange={(e) => { if (e.target.value) run("fontName", e.target.value); e.target.value = ""; }}><option value="" disabled>Font</option>{FONTS.map(([n, f]) => <option key={n} value={f} style={{ fontFamily: f }}>{n}</option>)}</select>
        <select aria-label="Font size" defaultValue="" onChange={(e) => { if (e.target.value) size(+e.target.value); e.target.value = ""; }}><option value="" disabled>Size</option>{SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</select><span className="sep" />
        <B t="Bold" on={fmt.b} act={() => run("bold")}><b>B</b></B><B t="Italic" on={fmt.i} act={() => run("italic")}><i>I</i></B><B t="Underline" on={fmt.u} act={() => run("underline")}><u>U</u></B><B t="Strikethrough" on={fmt.s} act={() => run("strikeThrough")}><s>S</s></B><span className="sep" />
        <span className="pop-wrap"><B t="Text colour" on={pop === "fore"} act={() => { restore(); setPop(pop === "fore" ? "" : "fore"); }}><span className="aA">A</span></B>
          {pop === "fore" && <div className="pop"><p>Text colour</p>{TEXT.map((c) => <button type="button" key={c} aria-label={`Use ${c}`} style={{ background: c }} onPointerDown={(e) => e.preventDefault()} onClick={() => run("foreColor", c)} />)}<div className="custom"><input type="color" value={custom} onChange={(e) => setCustom(e.target.value)} aria-label="Custom colour" /><button type="button" onClick={() => run("foreColor", custom)}>Use</button></div></div>}</span>
        <span className="pop-wrap"><B t="Highlight" on={pop === "back"} act={() => { restore(); setPop(pop === "back" ? "" : "back"); }}><span className="hl-ico">▇</span></B>
          {pop === "back" && <div className="pop"><p>Highlight</p>{HIGH.map((c) => <button type="button" key={c} aria-label={`Highlight with ${c}`} style={{ background: c }} onPointerDown={(e) => e.preventDefault()} onClick={() => run("hiliteColor", c)} />)}</div>}</span><span className="sep" />
        <B t="Align left" act={() => run("justifyLeft")}><Al a="left" /></B><B t="Centre" act={() => run("justifyCenter")}><Al a="center" /></B><B t="Align right" act={() => run("justifyRight")}><Al a="right" /></B><B t="Justify" act={() => run("justifyFull")}><Al a="justify" /></B><span className="sep" />
        <B t="Bullet list" act={() => run("insertUnorderedList")}>• List</B><B t="Numbered list" act={() => run("insertOrderedList")}>1. List</B><span className="sep" />
        <B t="Insert link" act={link}>Link</B><B t="Upload a picture" act={() => file.current?.click()}>{busy ? "Uploading…" : "Picture"}</B><B t="Picture from a link" act={imageUrl}>Image URL</B><B t="Clear formatting" act={() => run("removeFormat")}>Clear</B>
        {tokens.map((t) => <button key={t} type="button" className="tok" title={`Insert ${t}`} onClick={() => { restore(); document.execCommand("insertText", false, t); emit(); }}>+ {t}</button>)}
      </div>
      <input ref={file} type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
      <div ref={ed} className="rte-area" contentEditable suppressContentEditableWarning spellCheck onInput={sync} onBlur={sync} onKeyUp={remember} onMouseUp={remember}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && ["b", "i", "u"].includes(e.key.toLowerCase())) { e.preventDefault(); run(({ b: "bold", i: "italic", u: "underline" } as Record<string, string>)[e.key.toLowerCase()]); } }}
        onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); sync(); }} aria-label="Content" role="textbox" aria-multiline />
    </div>
  );
}
