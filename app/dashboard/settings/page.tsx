import { DashboardAuthGate } from "@/app/dashboard/_ui/DashboardAuthGate";
import { Settings } from "../_ui/Settings";
export default function Page() {
  return (
    <DashboardAuthGate>
      <Settings />
    </DashboardAuthGate>
  );
}
