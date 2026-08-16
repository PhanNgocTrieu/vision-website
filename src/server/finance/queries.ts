import { and, desc, eq, gte, isNull, lte } from "drizzle-orm";

import {
  financeAccounts,
  financeCategories,
  funds,
  people,
  transactions,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { sumByDirection } from "@/server/domain";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export const listFinanceLookups = async () => {
  const db = getDb();
  const [accounts, fundRows, categories] = await Promise.all([
    db.select().from(financeAccounts),
    db.select().from(funds),
    db.select().from(financeCategories),
  ]);
  return { accounts, funds: fundRows, categories };
};

export const listTransactions = async (
  context: AccessContext,
  input: { from?: string; to?: string },
) => {
  if (!hasPermission(context.grants, "finance.read")) {
    return [];
  }

  const db = getDb();
  const conditions = [isNull(transactions.deletedAt)];
  if (input.from) {
    conditions.push(gte(transactions.occurredOn, input.from));
  }
  if (input.to) {
    conditions.push(lte(transactions.occurredOn, input.to));
  }

  return db
    .select({
      id: transactions.id,
      amount: transactions.amount,
      direction: transactions.direction,
      occurredOn: transactions.occurredOn,
      description: transactions.description,
      method: transactions.method,
      reference: transactions.reference,
      accountName: financeAccounts.name,
      fundName: funds.name,
      categoryName: financeCategories.name,
      donorGivenName: people.givenName,
      donorFamilyName: people.familyName,
      donorPreferredName: people.preferredName,
    })
    .from(transactions)
    .innerJoin(financeAccounts, eq(transactions.accountId, financeAccounts.id))
    .innerJoin(funds, eq(transactions.fundId, funds.id))
    .innerJoin(
      financeCategories,
      eq(transactions.categoryId, financeCategories.id),
    )
    .leftJoin(people, eq(transactions.donorPersonId, people.id))
    .where(and(...conditions))
    .orderBy(desc(transactions.occurredOn));
};

export const financeTotals = async (
  context: AccessContext,
  input: { from?: string; to?: string },
) => {
  const rows = await listTransactions(context, input);
  return sumByDirection(rows);
};

export const financeByFund = async (
  context: AccessContext,
  input: { from?: string; to?: string },
) => {
  const rows = await listTransactions(context, input);
  const map = new Map<string, { income: number; expense: number }>();
  for (const row of rows) {
    const current = map.get(row.fundName) ?? { income: 0, expense: 0 };
    const amount = Number(row.amount);
    if (row.direction === "in") {
      current.income += amount;
    } else {
      current.expense += amount;
    }
    map.set(row.fundName, current);
  }
  return [...map.entries()].map(([fund, totals]) => ({
    fund,
    ...totals,
    net: totals.income - totals.expense,
  }));
};

export const monthIncomeExpense = async (
  context: AccessContext,
  year: number,
  month: number,
) => {
  const from = `${year}-${String(month).padStart(2, "0")}-01`;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const to = `${year}-${String(month).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return financeTotals(context, { from, to });
};
