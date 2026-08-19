import { AccessBadge } from "@/components/access-badge";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { highestAccessTier } from "@/server/access-policy";
import { getAccessContext } from "@/server/session";
import { getTranslations } from "next-intl/server";

export const AppAccessChip = async () => {
  const t = await getTranslations();
  let context = null;
  try {
    context = isDatabaseConfigured() ? await getAccessContext() : null;
  } catch (error) {
    console.error("Access chip could not load context", error);
  }

  const tier = highestAccessTier(
    (context?.grants ?? []).map((grant) => grant.roleCode),
  );

  return (
    <Link href="/settings" className="hidden sm:inline-flex">
      <AccessBadge tier={tier} label={t(`access.tiers.${tier}`)} />
    </Link>
  );
};
