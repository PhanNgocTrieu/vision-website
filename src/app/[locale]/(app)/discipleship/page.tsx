import { getTranslations } from "next-intl/server";

import { TrackForm } from "@/components/discipleship/track-forms";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { SurfaceList, SurfaceRow } from "@/components/surface-list";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { listTracks } from "@/server/discipleship/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function DiscipleshipPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "discipleship.read")) {
    return <PermissionEmpty />;
  }
  const tracks = await listTracks(context);
  const canWrite = hasPermission(context.grants, "discipleship.write");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("discipleship.title")}
        guideHref="/help#discipleship"
        guideLabel={t("help.open")}
      />
      {canWrite ? <TrackForm /> : null}
      {tracks.length === 0 ? (
        <EmptyState message={t("discipleship.empty")} />
      ) : (
        <SurfaceList>
          {tracks.map((track) => (
            <Link key={track.id} href={`/discipleship/${track.id}`} className="block">
              <SurfaceRow>
                <p className="truncate font-medium">{track.name}</p>
              </SurfaceRow>
            </Link>
          ))}
        </SurfaceList>
      )}
    </div>
  );
}
