import type { Metadata } from "next";
import { StatsPanel } from "@/components/stats/StatsPanel";

export const metadata: Metadata = {
  title: "Statistik",
};

export default function StatsPage() {
  return <StatsPanel />;
}
