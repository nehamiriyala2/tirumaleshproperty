import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/site";

/** Company logo on a white plate so the navy/gold artwork reads on any background. */
export default function Logo({
  size = "md",
  priority = false,
  plain = false,
}: {
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  /** Draw without the white plate (for light backgrounds). */
  plain?: boolean;
}) {
  const h = { sm: "h-11", md: "h-14", lg: "h-20" }[size];
  return (
    <Link
      href="/"
      aria-label={`${site.name} — home`}
      className={`inline-flex ${h} shrink-0 items-center transition ${
        plain ? "" : "rounded-xl bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-black/5 hover:shadow-md"
      }`}
    >
      <Image
        src={site.logo.src}
        width={site.logo.width}
        height={site.logo.height}
        alt={`${site.name} logo`}
        priority={priority}
        sizes="160px"
        className="h-full w-auto"
      />
    </Link>
  );
}
