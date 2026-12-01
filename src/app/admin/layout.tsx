import "./admin.css";
import { NetworkStatus } from "@/app/components/network";

// Admin shell. Styles are scoped under .adm so they can never leak into the public site.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="adm"><NetworkStatus />{children}</div>;
}
