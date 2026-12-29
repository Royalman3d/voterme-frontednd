import { DashboardAuthGate } from "./_ui/DashboardAuthGate";
import { Overview } from "./_ui/Overview";

export default function Page() {
  return (
    <DashboardAuthGate>
      <Overview />
    </DashboardAuthGate>
  );
}
