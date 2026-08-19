import { getTranslations } from "next-intl/server";

import { AccessBadge } from "@/components/access-badge";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { AccessMatrix } from "@/components/settings/access-matrix";
import { RevokeRoleButton } from "@/components/settings/revoke-role-button";
import { RoleAssignForm } from "@/components/settings/role-assign-form";
import { isDatabaseConfigured } from "@/lib/db";
import { listOrgUnits } from "@/server/org/queries";
import { highestAccessTier } from "@/server/access-policy";
import { hasPermission, personDisplayName } from "@/server/rbac";
import { getAccessContext } from "@/server/session";
import {
  listDirectoryUsers,
  listUserRoleRows,
} from "@/server/settings/queries";

export default async function SettingsPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }

  const context = await getAccessContext();
  if (!context) {
    return <PermissionEmpty />;
  }

  const canAssign = hasPermission(context.grants, "settings.write");
  const tier = highestAccessTier(context.grants.map((grant) => grant.roleCode));
  const [directory, grants, units] = await Promise.all([
    canAssign ? listDirectoryUsers() : Promise.resolve([]),
    canAssign ? listUserRoleRows() : Promise.resolve([]),
    canAssign ? listOrgUnits(context) : Promise.resolve([]),
  ]);

  const users = directory.map((user) => ({
    id: user.id,
    label:
      user.familyName && user.givenName
        ? personDisplayName({
            familyName: user.familyName,
            givenName: user.givenName,
            preferredName: user.preferredName,
          })
        : (user.email ?? user.phone ?? user.id),
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("access.title")}
        description={t("access.intro")}
        guideHref="/help#settings"
        guideLabel={t("help.open")}
        actions={<AccessBadge tier={tier} label={t(`access.tiers.${tier}`)} />}
      />
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t("access.yourRoles")}</h2>
        {context.grants.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("dashboard.noAccess")}</p>
          ) : (
          <ul className="flex flex-wrap gap-2 text-sm">
          {context.grants.map((grant) => (
            <li
              key={`${grant.roleCode}-${grant.orgUnitId ?? "global"}`}
              className="rounded-full bg-muted px-3 py-1"
            >
              {t(`access.roles.${grant.roleCode}`)}
              {grant.orgUnitId ? ` · ${t("access.scoped")}` : ""}
            </li>
          ))}
        </ul>
          )}
      </section>
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t("access.matrixTitle")}</h2>
        <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
          {t("access.matrixHelp")}
        </p>
        <AccessMatrix />
      </section>
      {canAssign ? (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold">{t("access.assignTitle")}</h2>
          <RoleAssignForm
            users={users}
            allowSuperAdmin={context.grants.some(
              (grant) => grant.roleCode === "super_admin",
            )}
            units={units.map((unit) => ({ id: unit.id, name: unit.name }))}
          />
          <ul className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8">
            {grants.map((row) => (
              <li
                key={row.id}
                className="flex min-w-0 items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <p className="min-w-0 truncate">
                  {users.find((user) => user.id === row.userId)?.label ??
                    row.userId}
                  <span className="text-muted-foreground">
                    {" · "}
                    {t(`access.roles.${row.roleCode}`)}
                    {row.orgUnitName ? ` · ${row.orgUnitName}` : ""}
                  </span>
                </p>
                <RevokeRoleButton userRoleId={row.id} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
