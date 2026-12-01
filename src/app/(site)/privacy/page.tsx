import { LegalDoc } from "@/app/components/legal";
import { LEGAL } from "@/lib/legal";
export const metadata = { title: LEGAL.privacy.title };
export default function Page() { return <LegalDoc doc="privacy" />; }
