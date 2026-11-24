import type { ReactNode } from "react";
import Reveal from "./Reveal";
import Ornament from "./classic/Ornament";

export default function SectionHeading({
  eyebrow,
  title,
  children,
  align = "center",
  tone = "light",
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
}) {
  const center = align === "center";
  return (
    <Reveal className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <p className={`eyebrow ${center ? "justify-center" : ""}`}>{eyebrow}</p>
      <h2
        className={`mt-4 text-3xl font-semibold leading-[1.15] sm:text-4xl lg:text-[2.75rem] ${
          tone === "dark" ? "text-white" : "text-navy-950"
        }`}
      >
        {title}
      </h2>
      {center && <Ornament className="mx-auto mt-5 max-w-xs" />}
      {children && (
        <div className={`mt-5 text-base leading-relaxed sm:text-lg ${tone === "dark" ? "text-navy-100/80" : "text-muted"}`}>
          {children}
        </div>
      )}
    </Reveal>
  );
}
