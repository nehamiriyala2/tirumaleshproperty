import type { CSSProperties } from "react";

/** Splits text into words that rise in one after another. */
export function AnimatedWords({
  text,
  startDelay = 0,
  step = 70,
  wordClassName = "",
}: {
  text: string;
  startDelay?: number;
  step?: number;
  wordClassName?: string;
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className={`word-rise ${wordClassName}`} style={{ "--d": `${startDelay + i * step}ms` } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/** Wrapper that fades its content up after a delay. */
export function FadeUp({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "p" | "nav" | "span";
}) {
  return (
    <Tag className={`fade-up ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}
