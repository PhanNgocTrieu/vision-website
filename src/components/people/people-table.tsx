import { getTranslations } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { personDisplayName } from "@/server/rbac";

type Row = {
  id: string;
  givenName: string;
  familyName: string;
  preferredName: string | null;
  phone: string | null;
  classification: string;
  statusLabel: string | null;
};

export const PeopleTable = async ({ rows }: { rows: Row[] }) => {
  const t = await getTranslations();

  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8">
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="text-muted-foreground">{t("people.familyName")}</TableHead>
          <TableHead className="text-muted-foreground">{t("people.phone")}</TableHead>
          <TableHead className="text-muted-foreground">{t("people.classification")}</TableHead>
          <TableHead className="text-muted-foreground">{t("people.status")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <Link className="font-medium hover:text-primary" href={`/people/${row.id}`}>
                {personDisplayName(row)}
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">{row.phone ?? "—"}</TableCell>
            <TableCell>
              <Badge variant="secondary">{t(`classifications.${row.classification}`)}</Badge>
            </TableCell>
            <TableCell>{row.statusLabel ?? "—"}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    </div>
  );
};
