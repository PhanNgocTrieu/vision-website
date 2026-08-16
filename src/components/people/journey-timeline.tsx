import { getTranslations } from "next-intl/server";

import { DeleteJourneyButton } from "@/components/people/delete-journey-button";

type Entry = {
  id: string;
  occurredOn: string;
  entryType: string;
  title: string;
  body: string | null;
};

export const JourneyTimeline = async ({
  entries,
  personId,
  canWrite,
}: {
  entries: Entry[];
  personId: string;
  canWrite: boolean;
}) => {
  const t = await getTranslations();

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("people.empty")}</p>;
  }

  return (
    <ol className="relative space-y-6 border-l pl-6">
      {entries.map((entry) => (
        <li key={entry.id} className="space-y-1">
          <div className="absolute -left-1.5 mt-1.5 size-3 rounded-full bg-primary" />
          <p className="text-xs text-muted-foreground">{entry.occurredOn}</p>
          <p className="text-sm font-medium">
            {t(`journeyTypes.${entry.entryType}`)}
          </p>
          <p className="font-semibold">{entry.title}</p>
          {entry.body ? (
            <p className="text-sm text-muted-foreground">{entry.body}</p>
          ) : null}
          {canWrite ? (
            <DeleteJourneyButton entryId={entry.id} personId={personId} />
          ) : null}
        </li>
      ))}
    </ol>
  );
};
