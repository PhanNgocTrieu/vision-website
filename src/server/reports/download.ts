"use server";

import ExcelJS from "exceljs";

import { getReportBundle } from "@/server/reports/queries";
import { requirePermission } from "@/server/session";

export const downloadReportsExcel = async () => {
  const context = await requirePermission("reports.read");
  const bundle = await getReportBundle(context);
  if (!bundle) {
    return "";
  }

  const workbook = new ExcelJS.Workbook();
  const statusSheet = workbook.addWorksheet("Status");
  statusSheet.addRow(["Status", "Count"]);
  for (const row of bundle.byStatus) {
    statusSheet.addRow([row.label, row.count]);
  }

  const unitSheet = workbook.addWorksheet("Departments");
  unitSheet.addRow(["Unit", "Count"]);
  for (const row of bundle.byUnit) {
    unitSheet.addRow([row.name, row.count]);
  }

  const financeSheet = workbook.addWorksheet("Finance");
  financeSheet.addRow(["Income", bundle.finance.income]);
  financeSheet.addRow(["Expense", bundle.finance.expense]);
  financeSheet.addRow(["Net", bundle.finance.net]);

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer).toString("base64");
};
