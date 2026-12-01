import Link from "next/link";
import { StatusPage } from "@/app/components/status-page";

export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <StatusPage code="404" title={<>Lost in the <em>delulu.</em></>} text="We looked everywhere, but the page you're after doesn't exist — or it has moved somewhere new.">
      <Link href="/" className="btn btn-lime">Back to home <span aria-hidden>↗</span></Link>
      <Link href="/blog" className="btn btn-line">Read the blog</Link>
      <Link href="/apply" className="btn btn-line">Apply now</Link>
    </StatusPage>
  );
}
