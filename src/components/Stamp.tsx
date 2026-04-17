import type { HTMLAttributes, ReactNode } from "react";

type StampVariant = "outline" | "solid" | "ghost";
type StampSize = "sm" | "md";

type StampProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  variant?: StampVariant;
  size?: StampSize;
  as?: "span" | "div";
};

export function Stamp({
  children,
  variant = "outline",
  size = "md",
  className,
  ...rest
}: StampProps) {
  const cls = [
    "stamp",
    `stamp--${variant}`,
    `stamp--${size}`,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={cls} {...rest}>
      {children}
    </span>
  );
}
