import { getTranslations } from "next-intl/server";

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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("people.familyName")}</TableHead>
          <TableHead>{t("people.phone")}</TableHead>
          <TableHead>{t("people.classification")}</TableHead>
          <TableHead>{t("people.status")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <Link className="font-medium underline" href={`/people/${row.id}`}>
                {personDisplayName(row)}
              </Link>
            </TableCell>
            <TableCell>{row.phone}</TableCell>
            <TableCell>{t(`classifications.${row.classification}`)}</TableCell>
            <TableCell>{row.statusLabel}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
