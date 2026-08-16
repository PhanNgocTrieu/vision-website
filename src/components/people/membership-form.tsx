"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addOrgMembership,
  endOrgMembership,
} from "@/server/people/related-actions";

export const MembershipForm = ({
  personId,
  orgUnits,
}: {
  personId: string;
  orgUnits: Array<{ id: string; name: string }>;
}) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <form
      className="grid gap-3 rounded-lg border p-4"
      action={async (formData) => {
        await addOrgMembership({
          personId,
          orgUnitId: String(formData.get("orgUnitId") ?? ""),
          orgRole: String(formData.get("orgRole") ?? "member"),
          status: String(formData.get("status") ?? "active"),
          startedOn: String(formData.get("startedOn") ?? ""),
          internshipEndsOn: String(formData.get("internshipEndsOn") ?? ""),
          progressPercent: Number(formData.get("progressPercent") || 0),
        });
        router.refresh();
      }}
    >
      <p className="font-medium">{t("people.addMembership")}</p>
      <Label>
        {t("people.orgUnit")}
        <select className="mt-1 h-11 w-full rounded-md border px-2" name="orgUnitId" required>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label>
          {t("people.orgRole")}
          <select className="mt-1 h-11 w-full rounded-md border px-2" name="orgRole">
            <option value="member">{t("orgRoles.member")}</option>
            <option value="leader">{t("orgRoles.leader")}</option>
            <option value="intern">{t("orgRoles.intern")}</option>
            <option value="assistant">{t("orgRoles.assistant")}</option>
          </select>
        </Label>
        <Label>
          {t("people.membershipStatus")}
          <select className="mt-1 h-11 w-full rounded-md border px-2" name="status">
            <option value="active">{t("membershipStatuses.active")}</option>
            <option value="intern">{t("membershipStatuses.intern")}</option>
            <option value="paused">{t("membershipStatuses.paused")}</option>
          </select>
        </Label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label>
          {t("people.startedOn")}
          <Input className="mt-1 h-11" type="date" name="startedOn" required />
        </Label>
        <Label>
          {t("people.internshipEndsOn")}
          <Input className="mt-1 h-11" type="date" name="internshipEndsOn" />
        </Label>
      </div>
      <Label>
        {t("people.progress")}
        <Input className="mt-1 h-11" type="number" min={0} max={100} name="progressPercent" />
      </Label>
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};

export const EndMembershipButton = ({
  membershipId,
  personId,
}: {
  membershipId: string;
  personId: string;
}) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11"
      onClick={async () => {
        await endOrgMembership(membershipId, personId);
        router.refresh();
      }}
    >
      {t("people.endMembership")}
    </Button>
  );
};
