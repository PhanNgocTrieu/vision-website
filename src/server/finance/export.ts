import { put } from "@vercel/blob";
import ExcelJS from "exceljs";

import { listTransactions } from "@/server/finance/queries";
import type { AccessContext } from "@/server/session";

export const buildFinanceWorkbook = async (
  context: AccessContext,
  input: { from?: string; to?: string },
) => {
  const rows = await listTransactions(context, input);
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Finance");
  sheet.addRow([
    "Date",
    "Direction",
    "Amount",
    "Fund",
    "Category",
    "Account",
    "Method",
    "Donor",
    "Description",
  ]);
  for (const row of rows) {
    const donor = [row.donorFamilyName, row.donorGivenName]
      .filter(Boolean)
      .join(" ");
    sheet.addRow([
      row.occurredOn,
      row.direction,
      Number(row.amount),
      row.fundName,
      row.categoryName,
      row.accountName,
      row.method,
      donor,
      row.description,
    ]);
  }
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

export const uploadBlobFile = async (
  file: File,
  visibility: "public" | "members" | "leaders",
) => {
  const blob = await put(file.name, file, {
    access: visibility === "public" ? "public" : "private",
    addRandomSuffix: true,
  });
  return blob;
};
