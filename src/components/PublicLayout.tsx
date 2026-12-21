import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { getSiteSettingsSafe } from "@/lib/settings";

export async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await getSiteSettingsSafe();

  return (
    <>
      <SiteHeader
        brandTitle={s.brandTitle}
        brandSubtitle={s.brandSubtitle}
        brandLogoUrl={s.brandLogoUrl}
        tickerLabel={s.tickerLabel}
        tickerText={s.tickerText}
        tickerUrl={s.tickerUrl}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter
        brandTitle={s.brandTitle}
        brandLogoUrl={s.brandLogoUrl}
        hostName={s.hostName}
        dateRangeText={s.dateRangeText}
        contactOrg={s.contactOrg}
        contactPhone={s.contactPhone}
        visitorToday={s.visitorToday}
        visitorTotal={s.visitorTotal}
      />
    </>
  );
}
