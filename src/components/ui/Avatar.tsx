import { cn, initials } from "@/lib/utils";

export function Avatar({
  name,
  color = "#2563EB",
  size = "md",
  className,
}: {
  name: string;
  color?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
  };
  return (
    <div
      className={cn("flex items-center justify-center rounded-full font-semibold text-white shrink-0", sizes[size], className)}
      style={{ backgroundColor: color }}
    >
      {initials(name || "?")}
    </div>
  );
}
