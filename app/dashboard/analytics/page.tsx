import { DashboardAuthGate } from "@/app/dashboard/_ui/DashboardAuthGate";
import { Analytics } from "../_ui/Analytics";
export default function Page() {
  return (
    <DashboardAuthGate>
      <Analytics />
    </DashboardAuthGate>
  );
}
