"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createTransaction } from "@/server/finance/actions";
import { transactionFormSchema } from "@/server/validation";

type Values = {
  accountId: string;
  fundId: string;
  categoryId: string;
  direction: "in" | "out";
  amount: number;
  occurredOn: string;
  description?: string;
  donorPersonId?: string;
  method: "cash" | "bank" | "online";
  reference?: string;
};

export const TransactionForm = ({
  accounts,
  funds,
  categories,
  people,
}: {
  accounts: Array<{ id: string; name: string }>;
  funds: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string; direction: string }>;
  people: Array<{ id: string; label: string }>;
}) => {
  const t = useTranslations();
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      accountId: accounts[0]?.id ?? "",
      fundId: funds[0]?.id ?? "",
      categoryId: categories[0]?.id ?? "",
      direction: "in",
      amount: 0,
      occurredOn: new Date().toISOString().slice(0, 10),
      method: "cash",
      donorPersonId: "",
    },
  });

  const [direction, setDirection] = useState<"in" | "out">("in");

  return (
    <form
      className="grid max-w-xl gap-4"
      onSubmit={form.handleSubmit(async (values) => {
        await createTransaction(values);
        router.push("/finance");
      })}
    >
      <Field label={t("finance.direction")}>
        <select
          className="native-select"
          value={direction}
          onChange={(event) => {
            const next = event.target.value as "in" | "out";
            setDirection(next);
            form.setValue("direction", next);
          }}
        >
          <option value="in">{t("finance.in")}</option>
          <option value="out">{t("finance.out")}</option>
        </select>
      </Field>
      <Field label={t("finance.amount")}>
        <Input className="h-11" type="number" min={1} step="1" {...form.register("amount")} />
      </Field>
      <Field label={t("finance.account")}>
        <select className="native-select" {...form.register("accountId")}>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t("finance.fund")}>
        <select className="native-select" {...form.register("fundId")}>
          {funds.map((fund) => (
            <option key={fund.id} value={fund.id}>
              {fund.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t("finance.category")}>
        <select className="native-select" {...form.register("categoryId")}>
          {categories
            .filter((category) => category.direction === direction)
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>
      </Field>
      <Field label={t("people.occurredOn")}>
        <Input className="h-11" type="date" {...form.register("occurredOn")} />
      </Field>
      <Field label={t("finance.donor")}>
        <select className="native-select" {...form.register("donorPersonId")}>
          <option value="">{t("org.none")}</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t("finance.method")}>
        <select className="native-select" {...form.register("method")}>
          <option value="cash">{t("finance.cash")}</option>
          <option value="bank">{t("finance.bank")}</option>
          <option value="online">{t("finance.online")}</option>
        </select>
      </Field>
      <Field label={t("finance.reference")}>
        <Input className="h-11" {...form.register("reference")} />
      </Field>
      <Button type="submit" className="h-11 w-fit" disabled={form.formState.isSubmitting}>
        {t("people.save")}
      </Button>
    </form>
  );
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid gap-2">
    <Label>{label}</Label>
    {children}
  </div>
);
