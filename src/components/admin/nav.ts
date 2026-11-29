import {
  Building2,
  FileText,
  Images,
  Inbox,
  LandPlot,
  LayoutDashboard,
  MapPinned,
  Settings,
  type LucideIcon,
} from "lucide-react";

/** Admin navigation, shared by the sidebar, the top bar breadcrumb and the command palette. */

export type NavItem = { href: string; label: string; Icon: LucideIcon; badge?: "enquiries"; keywords?: string };
export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Main",
    items: [
      { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, keywords: "home overview stats" },
      { href: "/admin/ventures", label: "Ventures", Icon: Building2, keywords: "projects layouts" },
      { href: "/admin/plots", label: "Plots", Icon: LandPlot, keywords: "plot status availability" },
      { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox, badge: "enquiries", keywords: "leads contacts visits" },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/gallery", label: "Gallery", Icon: Images, keywords: "photos images" },
      { href: "/admin/locations", label: "Locations", Icon: MapPinned, keywords: "areas places" },
      { href: "/admin/documents", label: "Documents", Icon: FileText, keywords: "brochures pdf approvals" },
    ],
  },
  {
    label: "System",
    items: [{ href: "/admin/settings", label: "Settings", Icon: Settings, keywords: "company logo whatsapp colours" }],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export const isActivePath = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

export function initials(nameOrEmail: string) {
  const words = nameOrEmail.split("@")[0].split(/[\s._-]+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "A").slice(0, 1)).toUpperCase();
}

/** "5 min ago", "2 h ago", "3 days ago". */
export function timeAgo(iso: string, now = Date.now()) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
