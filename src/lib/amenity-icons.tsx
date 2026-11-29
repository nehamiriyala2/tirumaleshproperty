import {
  Baby,
  Building2,
  Bus,
  Cctv,
  CloudRain,
  Compass,
  DoorOpen,
  Droplets,
  Flower2,
  Lightbulb,
  Route,
  ShieldCheck,
  Sparkles,
  Trees,
  Waves,
  WavesLadder,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/**
 * Predefined amenity icon set. The admin ticks amenities from the `amenities` table;
 * each row's `key` picks its icon here. Unknown keys fall back to a generic icon.
 */
export const AMENITY_ICONS: Record<string, LucideIcon> = {
  avenue_plantation: Trees,
  rain_water_harvesting: CloudRain,
  internal_roads: Route,
  saucer_drains: Waves,
  cctv: Cctv,
  underground_drainage: Wrench,
  childrens_play_area: Baby,
  entrance_arch: DoorOpen,
  water_connection: Droplets,
  street_lights: Lightbulb,
  sewerage: Wrench,
  landscape: Flower2,
  vastu: Compass,
  club_house: Building2,
  security: ShieldCheck,
  swimming_pool: WavesLadder,
  easy_access: Bus,
};

export function AmenityIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  const Icon = AMENITY_ICONS[iconKey] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.6} aria-hidden />;
}
