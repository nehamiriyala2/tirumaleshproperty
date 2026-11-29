import Image from "next/image";
import Link from "next/link";

type LogoImg = { src: string; width: number; height: number };

/** Company logo (from site settings). `plain` draws it without the white plate. */
export default function Logo({
  logo,
  name,
  size = "md",
  priority = false,
  plain = false,
}: {
  logo: LogoImg;
  name: string;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  plain?: boolean;
}) {
  const h = { sm: "h-11", md: "h-14", lg: "h-20" }[size];
  return (
    <Link
      href="/"
      aria-label={`${name} — home`}
      className={`inline-flex ${h} shrink-0 items-center transition ${
        plain ? "" : "rounded-xl bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-black/5 hover:shadow-md"
      }`}
    >
      <Image src={logo.src} width={logo.width} height={logo.height} alt={`${name} logo`} priority={priority} sizes="180px" className="h-full w-auto" />
    </Link>
  );
}
