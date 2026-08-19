import { Card, CardContent } from "@/components/ui/card";

export const StatCard = ({
  title,
  value,
}: {
  title: string;
  value: number;
}) => (
  <Card className="border-none ring-1 ring-foreground/8">
    <CardContent className="pt-1">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">
        {value}
      </p>
    </CardContent>
  </Card>
);
