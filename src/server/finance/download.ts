"use server";

import { buildFinanceWorkbook } from "@/server/finance/export";
import { requirePermission } from "@/server/session";

export const downloadFinanceExcel = async (from?: string, to?: string) => {
  const context = await requirePermission("finance.read");
  const buffer = await buildFinanceWorkbook(context, { from, to });
  return buffer.toString("base64");
};
