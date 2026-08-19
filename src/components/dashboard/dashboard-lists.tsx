import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const DashboardLists = ({
  eventsTitle,
  tasksTitle,
  events,
  tasks,
  emptyEvents,
  emptyTasks,
}: {
  eventsTitle: string;
  tasksTitle: string;
  emptyEvents: string;
  emptyTasks: string;
  events: Array<{ id: string; name: string; startsAt: Date | string }>;
  tasks: Array<{ id: string; title: string; dueOn: string | null }>;
}) => (
  <div className="grid gap-4 md:grid-cols-2">
    <Card className="border-none">
      <CardHeader>
        <CardTitle className="font-heading">{eventsTitle}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {events.length === 0 ? (
          <p className="text-sm text-pretty text-muted-foreground">{emptyEvents}</p>
        ) : (
          events.map((event) => (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              className="flex min-h-10 min-w-0 items-center rounded-lg px-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              <span className="truncate">{event.name}</span>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
    <Card className="border-none">
      <CardHeader>
        <CardTitle className="font-heading">{tasksTitle}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {tasks.length === 0 ? (
          <p className="text-sm text-pretty text-muted-foreground">{emptyTasks}</p>
        ) : (
          tasks.map((task) => (
            <Link
              key={task.id}
              href={`/tasks/${task.id}`}
              className="flex min-h-10 min-w-0 items-center rounded-lg px-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              <span className="truncate">{task.title}</span>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  </div>
);
