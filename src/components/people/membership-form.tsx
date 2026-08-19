"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { FormActions, FormCard, FormRow } from "@/components/form-layout";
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
    <FormCard
      title={t("people.addMembership")}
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
      <Label>
        {t("people.orgUnit")}
        <select className="native-select" name="orgUnitId" required>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <FormRow>
        <Label>
          {t("people.orgRole")}
          <select className="native-select" name="orgRole">
            <option value="member">{t("orgRoles.member")}</option>
            <option value="leader">{t("orgRoles.leader")}</option>
            <option value="intern">{t("orgRoles.intern")}</option>
            <option value="assistant">{t("orgRoles.assistant")}</option>
          </select>
        </Label>
        <Label>
          {t("people.membershipStatus")}
          <select className="native-select" name="status">
            <option value="active">{t("membershipStatuses.active")}</option>
            <option value="intern">{t("membershipStatuses.intern")}</option>
            <option value="paused">{t("membershipStatuses.paused")}</option>
          </select>
        </Label>
      </FormRow>
      <FormRow>
        <Label>
          {t("people.startedOn")}
          <Input type="date" name="startedOn" required />
        </Label>
        <Label>
          {t("people.internshipEndsOn")}
          <Input type="date" name="internshipEndsOn" />
        </Label>
      </FormRow>
      <Label>
        {t("people.progress")}
        <Input type="number" min={0} max={100} name="progressPercent" />
      </Label>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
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
      onClick={async () => {
        await endOrgMembership(membershipId, personId);
        router.refresh();
      }}
    >
      {t("people.endMembership")}
    </Button>
  );
};
