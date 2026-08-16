import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { TransactionForm } from "@/components/finance/transaction-form";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { listFinanceLookups } from "@/server/finance/queries";
import { listPeople } from "@/server/people/queries";
import { personDisplayName } from "@/server/rbac";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function NewTransactionPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "finance.write")) {
    return <PermissionEmpty />;
  }

  const [lookups, people] = await Promise.all([
    listFinanceLookups(),
    listPeople(context, {}),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("finance.new")}</h1>
      <TransactionForm
        accounts={lookups.accounts}
        funds={lookups.funds}
        categories={lookups.categories}
        people={people.map((person) => ({
          id: person.id,
          label: personDisplayName(person),
        }))}
      />
    </div>
  );
}
