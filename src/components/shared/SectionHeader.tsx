import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
}

export const SectionHeader = ({
  title,
  description,
  action,
  align = "left",
  tone = "light",
}: SectionHeaderProps) => {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-10",
        align === "center" && "md:flex-col md:items-center",
      )}
    >
      <div className={cn("max-w-2xl", alignClass)}>
        <h2
          className={cn(
            "font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-balance leading-tight",
            isDark ? "text-primary-foreground" : "text-foreground",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "text-sm sm:text-base mt-2.5 leading-relaxed",
              isDark ? "text-primary-foreground/85" : "text-muted-foreground",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
