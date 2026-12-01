import fs from "node:fs";
import path from "node:path";
import { Art } from "./art";
import { GraphicView } from "./graphic-view";

const EXT = "json|lottie|mp4|webm|gif|webp|apng|png|jpe?g|svg";
/**
 * A drop-in slot for your own motion graphic. Put a file named after the slot in /public/graphics:
 *   hero.json · hero.lottie · hero.mp4 · hero.webm · hero.gif · hero.webp · hero.png · hero.svg …
 * (slots: hero, apply, checkout). With no file, the built-in animation is used.
 */
export function Graphic({ slot }: { slot: "hero" | "apply" | "checkout" }) {
  let file = "";
  try { file = fs.readdirSync(path.join(process.cwd(), "public", "graphics")).find((f) => new RegExp(`^${slot}\\.(${EXT})$`, "i").test(f)) || ""; } catch { /* folder missing */ }
  return <div className="gfx">{file ? <GraphicView src={`/graphics/${file}`} /> : <Art />}</div>;
}
