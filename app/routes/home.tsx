import type { Route } from "./+types/home";
import { Welcome } from "~/welcome/welcome";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Smart-home Digital Twin" },
    { name: "course", content: "IDIG4110-Modern-Software-Engineering" },
  ];
}

export default function Home() {
  return <Welcome />;
}
