import { getTranslations } from "next-intl/server";

import { GuidePanel } from "@/components/guide/guide-panel";
import { PageHeader } from "@/components/page-header";

export default async function HelpPage() {
  const t = await getTranslations();

  return (
    <div className="space-y-8">
      <PageHeader title={t("help.title")} description={t("help.intro")} />
      <GuidePanel namespace="help" />
    </div>
  );
}
