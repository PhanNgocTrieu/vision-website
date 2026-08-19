"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { FormActions, FormCard, FormField } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { ROLE_CODES, roleNeedsOrgScope } from "@/server/access-policy";
import { assignUserRole } from "@/server/settings/actions";

type UserOption = { id: string; label: string };
type UnitOption = { id: string; name: string };

export const RoleAssignForm = ({
  users,
  units,
  allowSuperAdmin,
}: {
  users: UserOption[];
  units: UnitOption[];
  allowSuperAdmin: boolean;
}) => {
  const t = useTranslations();
  const [pending, startTransition] = useTransition();
  const roleCodes = ROLE_CODES.filter(
    (code) => allowSuperAdmin || code !== "super_admin",
  );

  return (
    <FormCard
      className="max-w-none"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const roleCode = String(data.get("roleCode") ?? "");
        startTransition(async () => {
          await assignUserRole({
            userId: String(data.get("userId") ?? ""),
            roleCode,
            orgUnitId: roleNeedsOrgScope(roleCode)
              ? String(data.get("orgUnitId") ?? "")
              : "",
          });
          event.currentTarget.reset();
        });
      }}
    >
      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FormField label={t("access.chooseUser")}>
          <select name="userId" required className="native-select min-w-0">
            <option value="">{t("access.chooseUser")}</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label={t("access.chooseRole")}>
          <select name="roleCode" required className="native-select min-w-0">
            <option value="">{t("access.chooseRole")}</option>
            {roleCodes.map((code) => (
              <option key={code} value={code}>
                {t(`access.roles.${code}`)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label={t("access.orgOptional")}>
          <select name="orgUnitId" className="native-select min-w-0">
            <option value="">{t("access.orgOptional")}</option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormActions>
          <Button type="submit" disabled={pending} className="w-full xl:mt-6">
            {t("access.assign")}
          </Button>
        </FormActions>
      </div>
    </FormCard>
  );
};
