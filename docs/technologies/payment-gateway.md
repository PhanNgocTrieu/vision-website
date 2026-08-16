# Payment gateway (planned, optional)

**Status:** Phase 3 records **manual** offerings (cash/bank/online *after the fact*). A payment API is a **later add-on**. Do not add Stripe/PayPal until asked.

## What is it?

A **payment gateway** takes card/bank payments on the internet and tells you “paid”. Examples: Stripe, PayOS, MoMo (VN). The church would get a checkout link; a **webhook** would create a `transactions` row.

## Why we wait

- Treasurers already enter cash on Sunday
- Finance permissions (`finance.write`) and soft-delete must be solid first
- Fees, refunds, and reconciliation are easy to get wrong pastorally and legally

## How to install

Not now. When chosen: official SDK, webhook route under `/api` with signature verify (like Clerk/Svix), never a public CRUD API.

## How to use — intended shape

```mermaid
sequenceDiagram
  actor Donor
  participant Checkout
  participant Gateway
  participant WH as /api/webhooks/payments
  participant Neon
  Donor->>Checkout: Give
  Checkout->>Gateway: Pay
  Gateway->>WH: payment.succeeded signed
  WH->>Neon: INSERT transactions direction=in
```

Map gateway ids to `transactions.reference`. Do not trust client “I paid”.

## Advanced

- Idempotent webhooks
- Funds/categories still chosen by treasurer policy, not the donor
- PCI: never store card numbers in Neon

## How to fix it

If someone adds a checkout before Phase 3 definition of done is used in real life, revert and use the transaction form.
