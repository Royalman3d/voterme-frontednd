import { DashboardAuthGate } from "@/app/dashboard/_ui/DashboardAuthGate";
import { PollDetail } from "../../_ui/PollDetail";
export default function Page() {
  return (
    <DashboardAuthGate>
      <PollDetail />
    </DashboardAuthGate>
  );
}
