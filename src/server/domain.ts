export type CalendarDay = {
  date: string;
  inMonth: boolean;
};

export const monthGrid = (year: number, month: number): CalendarDay[] => {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const startWeekday = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: CalendarDay[] = [];

  for (let offset = 0; offset < startWeekday; offset += 1) {
    const day = new Date(Date.UTC(year, month - 1, 1 - (startWeekday - offset)));
    cells.push({ date: day.toISOString().slice(0, 10), inMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const mm = String(month).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    cells.push({ date: `${year}-${mm}-${dd}`, inMonth: true });
  }

  while (cells.length % 7 !== 0) {
    const last = new Date(`${cells[cells.length - 1].date}T00:00:00Z`);
    last.setUTCDate(last.getUTCDate() + 1);
    cells.push({ date: last.toISOString().slice(0, 10), inMonth: false });
  }

  return cells;
};

export const bookingsOverlap = (
  aStart: Date | string,
  aEnd: Date | string,
  bStart: Date | string,
  bEnd: Date | string,
): boolean => {
  const as = new Date(aStart).getTime();
  const ae = new Date(aEnd).getTime();
  const bs = new Date(bStart).getTime();
  const be = new Date(bEnd).getTime();
  return as < be && bs < ae;
};

export const attendanceCount = (rows: Array<{ status: string }>): number =>
  rows.filter((row) => row.status === "attended").length;

export const sumByDirection = (
  rows: Array<{
    direction: string;
    amount: string | number;
    deletedAt?: Date | string | null;
  }>,
): { income: number; expense: number; net: number } => {
  let income = 0;
  let expense = 0;
  for (const row of rows) {
    if (row.deletedAt) {
      continue;
    }
    const amount =
      typeof row.amount === "string" ? Number(row.amount) : row.amount;
    if (!Number.isFinite(amount)) {
      continue;
    }
    if (row.direction === "in") {
      income += amount;
    } else if (row.direction === "out") {
      expense += amount;
    }
  }
  return { income, expense, net: income - expense };
};

export const formatVnd = (amount: number, locale = "vi-VN"): string =>
  `${new Intl.NumberFormat(locale).format(amount)} ₫`;

export const isLeaderRole = (roleCodes: string[]): boolean =>
  roleCodes.some((code) =>
    ["super_admin", "pastor", "treasurer", "dept_leader"].includes(code),
  );

export const canViewDocument = (
  visibility: string,
  isAuthenticated: boolean,
  isLeader: boolean,
): boolean => {
  if (visibility === "public") {
    return true;
  }
  if (visibility === "members") {
    return isAuthenticated;
  }
  return isLeader;
};

export const isOverdueTask = (
  dueOn: Date | string | null,
  status: string,
  today = new Date(),
): boolean => {
  if (!dueOn || status === "done" || status === "cancelled") {
    return false;
  }
  const due = new Date(dueOn);
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due.getTime() < start.getTime();
};

export const toDatetimeLocal = (value: Date | string): string => {
  const date = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
