import { LegalDoc } from "@/app/components/legal";
import { LEGAL } from "@/lib/legal";
export const metadata = { title: LEGAL.cookies.title };
export default function Page() { return <LegalDoc doc="cookies" />; }
