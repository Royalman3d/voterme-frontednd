import { DashboardAuthGate } from "../_ui/DashboardAuthGate";
import { PollsList } from "../_ui/PollsList";

export default function Page() {
  return (
    <DashboardAuthGate>
      <PollsList />
    </DashboardAuthGate>
  );
}
