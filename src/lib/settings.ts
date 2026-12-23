import { unstable_cache } from "next/cache";
import { DEFAULT_SITE_SETTING } from "./default-settings";
import { ensureMigrated35 } from "./migrate-35";
import { prisma } from "./prisma";

export { DEFAULT_SITE_SETTING };

const fetchSiteSettingsCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    const setting = await prisma.siteSetting.findUnique({ where: { id: 1 } });
    return setting ?? DEFAULT_SITE_SETTING;
  },
  ["site-settings-v35-logo2"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getSiteSettingsSafe() {
  try {
    return await fetchSiteSettingsCached();
  } catch {
    return DEFAULT_SITE_SETTING;
  }
}
