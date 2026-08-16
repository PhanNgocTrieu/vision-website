import { headers } from "next/headers";
import { Webhook } from "svix";

import { upsertClerkUser } from "@/lib/clerk-sync";

type ClerkWebhookUser = {
  id: string;
  email_addresses?: Array<{ email_address: string }>;
  phone_numbers?: Array<{ phone_number: string }>;
};

export async function POST(request: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return new Response("CLERK_WEBHOOK_SECRET is not set", { status: 501 });
  }

  const payload = await request.text();
  const headerList = await headers();
  const svixId = headerList.get("svix-id");
  const svixTimestamp = headerList.get("svix-timestamp");
  const svixSignature = headerList.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new Response("Missing Svix headers", { status: 400 });
  }

  const webhook = new Webhook(secret);
  let event: { type: string; data: ClerkWebhookUser };

  try {
    event = webhook.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as { type: string; data: ClerkWebhookUser };
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    await upsertClerkUser({
      authUserId: event.data.id,
      email: event.data.email_addresses?.[0]?.email_address ?? null,
      phone: event.data.phone_numbers?.[0]?.phone_number ?? null,
    });
  }

  return new Response("ok", { status: 200 });
}
