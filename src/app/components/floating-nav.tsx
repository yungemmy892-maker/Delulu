"use client";
import { usePathname } from "next/navigation";
export function FloatingNav() { const pathname = usePathname(); return <nav className="floating-nav"><a className="brand" href="/">UNFOLD<span>®</span></a><div className="nav-links"><a className={pathname === "/" ? "active" : ""} href="/">Home</a><a href="/#experience">Experience</a><a className={pathname === "/apply" ? "active" : ""} href="/apply">Apply</a></div><a href="/apply" className="nav-apply">Apply now <span>↗</span></a></nav>; }
