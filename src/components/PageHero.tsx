import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { HeroBackdrop } from "./HeroBackdrop";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
  icon?: React.ReactNode;
}

export function PageHero({
  title,
  subtitle,
  breadcrumbs,
  icon,
}: PageHeroProps) {
  return (
    <section className="hero-scene text-white py-10 md:py-12">
      <HeroBackdrop variant="compact" />
      <div className="relative z-10 max-w-7xl mx-auto px-4">
        <nav aria-label="breadcrumb" className="mb-3 animate-fade-up">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/75">
            {breadcrumbs.map((crumb, idx) => (
              <li key={idx} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="hover:text-[var(--accent-200)] transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[var(--accent-200)] font-medium">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="animate-fade-up-1 font-head font-semibold text-2xl sm:text-3xl md:text-4xl text-white flex items-center gap-3">
          {icon && <span className="animate-scale-in text-[var(--accent-300)] shrink-0">{icon}</span>}
          <span>{title}</span>
        </h1>
        {subtitle && (
          <p className="animate-fade-up-2 mt-2 text-white/80 text-sm sm:text-base max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
