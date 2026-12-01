import { StatusPage, WifiOff } from "@/app/components/status-page";
import { Retry } from "@/app/components/retry";

export const metadata = { title: "You're offline" };
export default function Offline() {
  return (
    <StatusPage code={<span className="status-icon"><WifiOff /></span>} title={<>You&apos;re <em>offline.</em></>} text="We can't reach DELU right now. Check your connection — this page will work again as soon as you're back online.">
      <Retry label="Try again" />
    </StatusPage>
  );
}
