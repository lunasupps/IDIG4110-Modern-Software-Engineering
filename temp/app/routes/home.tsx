import type { Route } from "./+types/home";
import { DigitalTwinDashboard } from "../components/DigitalTwinDashboard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Smarthome Digital Twin" },
    { name: "course", content: "IDIG4110 Modern Software Engineering" },
    { name: "description", content: "Digital Twin dashboard for smart home management" },
  ];
}

export default function Home() {
  return <DigitalTwinDashboard />;
}
