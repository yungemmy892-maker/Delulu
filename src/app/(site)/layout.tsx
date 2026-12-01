import "./site.css";
import { Presence } from "@/app/components/presence";
import { NetworkStatus } from "@/app/components/network";

// Public website shell. Nothing from the admin area is loaded or styled here.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <noscript><style>{".site .reveal{opacity:1!important;transform:none!important}.site .w{animation:none!important}"}</style></noscript>
      <Presence />
      <NetworkStatus register />
      {children}
    </div>
  );
}
