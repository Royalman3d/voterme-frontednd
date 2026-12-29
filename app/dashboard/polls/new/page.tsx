import { DashboardAuthGate } from "@/app/dashboard/_ui/DashboardAuthGate";
import { PollsList } from "../../_ui/PollsList";
export default function Page() {
  return (
    <DashboardAuthGate>
      <PollsList create />
    </DashboardAuthGate>
  );
}
