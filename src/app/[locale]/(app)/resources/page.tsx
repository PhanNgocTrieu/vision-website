import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { ResourceForm } from "@/components/resources/resource-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { isDatabaseConfigured } from "@/lib/db";
import { listResources } from "@/server/events/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function ResourcesPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "resources.read")) {
    return <PermissionEmpty />;
  }
  const rows = await listResources(context);
  const canWrite = hasPermission(context.grants, "resources.write");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("resources.title")}
        guideHref="/help#resources"
        guideLabel={t("help.open")}
      />
      {canWrite ? <ResourceForm /> : null}
      {rows.length === 0 ? (
        <EmptyState message={t("resources.empty")} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("resources.name")}</TableHead>
              <TableHead>{t("resources.type")}</TableHead>
              <TableHead>{t("resources.capacity")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{t(`resourceTypes.${row.type}`)}</TableCell>
                <TableCell>{row.capacity}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
