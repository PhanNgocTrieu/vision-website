import { getTranslations } from "next-intl/server";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  POLICY_MODULES,
  ROLE_CODES,
  matrixLevelForRole,
} from "@/server/access-policy";

export const AccessMatrix = async () => {
  const t = await getTranslations();

  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="sticky left-0 z-10 min-w-28 bg-card">
              {t("access.module")}
            </TableHead>
            {ROLE_CODES.map((code) => (
              <TableHead key={code} className="min-w-24">
                {t(`access.roles.${code}`)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {POLICY_MODULES.map((module) => (
            <TableRow key={module}>
              <TableCell className="sticky left-0 z-10 max-w-none bg-card font-medium whitespace-nowrap">
                {t(`nav.${module === "news" ? "news" : module}`)}
              </TableCell>
              {ROLE_CODES.map((role) => {
                const level = matrixLevelForRole(role, module);
                return (
                  <TableCell key={`${role}-${module}`} className="max-w-none text-xs">
                    {level === "none" ? "—" : t(`access.levels.${level}`)}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
