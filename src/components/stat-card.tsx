import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const StatCard = ({
  title,
  value,
}: {
  title: string;
  value: number;
}) => (
  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
    </CardContent>
  </Card>
);
