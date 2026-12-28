import { App } from "@/components/App";

/** Rendered per visit, because the security policy needs a fresh one-time code each time. */
export const dynamic = "force-dynamic";

export default function Page() {
  return <App />;
}
