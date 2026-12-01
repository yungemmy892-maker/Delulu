"use client";
export function Retry({ label = "Try again", onClick }: { label?: string; onClick?: () => void }) {
  return <button className="btn btn-lime" onClick={onClick || (() => location.reload())}>{label} <span aria-hidden>↻</span></button>;
}
