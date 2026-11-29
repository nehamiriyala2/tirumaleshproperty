import {
  Building2,
  GraduationCap,
  Home,
  IndianRupee,
  Landmark,
  Plane,
  Route,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Trees,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { WHY_ICON_KEYS } from "./validation";

/** Icons the admin can pick for "Why invest" cards (keys stored in venture_why_cards.icon). */
export const WHY_ICONS: Record<(typeof WHY_ICON_KEYS)[number], { Icon: LucideIcon; label: string }> = {
  route: { Icon: Route, label: "Roads / connectivity" },
  trees: { Icon: Trees, label: "Greenery" },
  "trending-up": { Icon: TrendingUp, label: "Growth / value" },
  shield: { Icon: ShieldCheck, label: "Security / approval" },
  school: { Icon: GraduationCap, label: "Education" },
  building: { Icon: Building2, label: "Development" },
  landmark: { Icon: Landmark, label: "Landmark / temple" },
  plane: { Icon: Plane, label: "Airport" },
  train: { Icon: TrainFront, label: "Railway" },
  home: { Icon: Home, label: "Home" },
  sparkles: { Icon: Sparkles, label: "Highlight" },
  "indian-rupee": { Icon: IndianRupee, label: "Price / returns" },
};

export function WhyIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  const Icon = WHY_ICONS[iconKey as keyof typeof WHY_ICONS]?.Icon ?? Sparkles;
  return <Icon className={className} strokeWidth={1.6} aria-hidden />;
}
