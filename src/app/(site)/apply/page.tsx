import { Graphic } from "@/app/components/graphic";
import { ApplyFlow } from "./apply-flow";
export const metadata = { title: "Apply" };
export default function ApplyPage() { return <ApplyFlow art={<Graphic slot="apply" />} />; }
