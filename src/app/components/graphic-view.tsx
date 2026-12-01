"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

const DotLottie = dynamic(() => import("@lottiefiles/dotlottie-react").then((m) => m.DotLottieReact), { ssr: false });

/** Plays any downloaded graphic: Lottie (.json/.lottie), video (.mp4/.webm) or images (.gif/.webp/.png/.svg/.apng). */
export function GraphicView({ src }: { src: string }) {
  const ext = src.split(".").pop()?.toLowerCase() || "";
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ext !== "json" || !box.current) return;
    let anim: { destroy: () => void } | undefined, dead = false;
    import("lottie-web").then((m) => { if (!dead && box.current) anim = m.default.loadAnimation({ container: box.current, renderer: "svg", loop: true, autoplay: true, path: src }); });
    return () => { dead = true; anim?.destroy(); };
  }, [ext, src]);

  if (ext === "json") return <div ref={box} role="img" aria-label="Animation" />;
  if (ext === "lottie") return <div><DotLottie src={src} loop autoplay /></div>;
  if (ext === "mp4" || ext === "webm") return <video src={src} autoPlay loop muted playsInline aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" />;
}
