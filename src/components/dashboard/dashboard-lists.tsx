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
    <Card className="border-none ring-1 ring-foreground/8">
      <CardHeader>
        <CardTitle>{eventsTitle}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyEvents}</p>
        ) : (
          events.map((event) => (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              className="flex min-h-10 min-w-0 items-center rounded-md px-2 text-sm font-medium hover:bg-muted"
            >
              <span className="truncate">{event.name}</span>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
    <Card className="border-none ring-1 ring-foreground/8">
      <CardHeader>
        <CardTitle>{tasksTitle}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyTasks}</p>
        ) : (
          tasks.map((task) => (
            <Link
              key={task.id}
              href={`/tasks/${task.id}`}
              className="flex min-h-10 min-w-0 items-center rounded-md px-2 text-sm font-medium hover:bg-muted"
            >
              <span className="truncate">{task.title}</span>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  </div>
);
