import Link from "next/link";
import { getSettings } from "@/lib/store";
import { fmtDate } from "@/lib/format";

export async function Cohort() {
  const s = await getSettings();
  if (!s.show || !(s.headline || s.deadline || s.startDate)) return null;
  return (
    <section className="cohort" aria-label="Internship announcement">
      <div className="shell cohort-grid">
        <div className="cell lead"><span className="mono">Next cohort</span><strong>{s.headline || "Applications open"}</strong>{s.note && <small>{s.note}</small>}</div>
        {s.deadline && <div className="cell"><span className="mono">Applications close</span><strong>{fmtDate(s.deadline)}</strong></div>}
        {s.startDate && <div className="cell"><span className="mono">Programme starts</span><strong>{fmtDate(s.startDate)}</strong></div>}
        <Link href="/apply" className="btn btn-ink">Apply <span aria-hidden>↗</span></Link>
      </div>
    </section>
  );
}
