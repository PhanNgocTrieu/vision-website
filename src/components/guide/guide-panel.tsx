import { getTranslations } from "next-intl/server";

import { APP_GUIDE_SECTIONS, PUBLIC_GUIDE_SECTIONS } from "@/lib/guide";

export const GuidePanel = async ({
  namespace,
}: {
  namespace: "guide" | "help";
}) => {
  const t = await getTranslations();
  const ids =
    namespace === "guide" ? PUBLIC_GUIDE_SECTIONS : APP_GUIDE_SECTIONS;

  return (
    <div className="grid gap-8 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
      <nav className="h-fit space-y-1 lg:sticky lg:top-20">
        {ids.map((id) => (
          <a
            key={id}
            href={`#${id}`}
            className="block truncate rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {t(`${namespace}.${id}.title`)}
          </a>
        ))}
      </nav>
      <div className="space-y-4">
        {ids.map((id) => (
          <section
            key={id}
            id={id}
            className="scroll-mt-24 rounded-xl bg-card/90 p-5 ring-1 ring-foreground/8 backdrop-blur-sm"
          >
            <h2 className="font-heading text-lg font-semibold tracking-tight text-balance">
              {t(`${namespace}.${id}.title`)}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
              {t(`${namespace}.${id}.body`)}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
};
