import { getTranslations } from "next-intl/server";

import { GuidePanel } from "@/components/guide/guide-panel";
import { PageHeader } from "@/components/page-header";

export default async function PublicGuidePage() {
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-14">
      <PageHeader title={t("guide.title")} description={t("guide.intro")} />
      <GuidePanel namespace="guide" />
    </div>
  );
}
