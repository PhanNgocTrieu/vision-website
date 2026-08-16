import { Link } from "@/i18n/navigation";
import { monthGrid } from "@/server/domain";
import { cn } from "@/lib/utils";

type EventItem = {
  id: string;
  name: string;
  startsAt: Date | string;
};

export const MonthCalendar = ({
  year,
  month,
  events,
  weekdayLabels,
}: {
  year: number;
  month: number;
  events: EventItem[];
  weekdayLabels: string[];
}) => {
  const cells = monthGrid(year, month);
  const byDate = new Map<string, EventItem[]>();
  for (const event of events) {
    const key = new Date(event.startsAt).toISOString().slice(0, 10);
    const list = byDate.get(key) ?? [];
    list.push(event);
    byDate.set(key, list);
  }

  return (
    <div className="hidden overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8 md:block">
      <div className="grid grid-cols-7 bg-muted/60 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {weekdayLabels.map((label) => (
          <div key={label} className="px-2 py-2">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell) => (
          <div
            key={cell.date}
            className={cn(
              "min-h-24 border-t border-r border-border/70 p-2 text-sm last:border-r-0",
              !cell.inMonth && "bg-muted/40 text-muted-foreground",
            )}
          >
            <p className="mb-1 font-medium">{Number(cell.date.slice(8))}</p>
            <div className="space-y-1">
              {(byDate.get(cell.date) ?? []).map((event) => (
                <Link
                  key={event.id}
                  href={`/events/${event.id}`}
                  className="block truncate rounded-md bg-primary/8 px-1.5 py-0.5 text-xs font-medium text-primary"
                >
                  {event.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
