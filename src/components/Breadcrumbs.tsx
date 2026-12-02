import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  variant = "light",
}: {
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
}) {
  const textColor =
    variant === "dark" ? "text-slate-300" : "text-slate-600";
  const activeColor =
    variant === "dark" ? "text-white font-semibold" : "text-[#0B2540] font-semibold";
  const hoverColor =
    variant === "dark" ? "hover:text-white" : "hover:text-[#0E5E99]";

  return (
    <nav aria-label="Breadcrumb" className={`flex items-center gap-1.5 text-xs sm:text-sm ${textColor}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={`inline-flex items-center gap-1 transition-colors ${hoverColor}`}
                >
                  {idx === 0 && <Home className="w-3.5 h-3.5 shrink-0" />}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <span aria-current="page" className={activeColor}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
