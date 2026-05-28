import type { ReactNode } from "react";

interface IconButtonProps {
  children: ReactNode;
  title: string;
  onClick?: () => void;
  type?: "button" | "submit";
  danger?: boolean;
}

// Render one compact Fluent-style icon button with an accessible text label.
export default function IconButton({
  children,
  title,
  onClick,
  type = "button",
  danger = false
}: IconButtonProps) {
  return (
    <button
      type={type}
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`fluent-icon-button ${danger ? "fluent-danger" : ""}`}
    >
      {children}
    </button>
  );
}
