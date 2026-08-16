import {neon} from "@neondatabase/serverless";
import {drizzle} from "drizzle-orm/neon-http";
import {and, eq} from "drizzle-orm";

import {
    financeAccounts,
    financeCategories,
    funds,
    permissions,
    rolePermissions,
    roles,
    memberStatuses
} from "./schema";

const url = process.env.DATABASE_URL;
if (! url) {
    throw new Error("DATABASE_URL is not set");
}

const db = drizzle(neon(url));

const statusRows = [
    [
        "visitor", "Visitor"
    ],
    [
        "seeker", "Seeker"
    ],
    [
        "new_believer", "New believer"
    ],
    [
        "member", "Member"
    ],
    [
        "inactive", "Inactive"
    ],
    [
        "transferred", "Transferred"
    ],
    [
        "deceased", "Deceased"
    ],
] as const;

const roleRows = [
    [
        "super_admin", "Super admin"
    ],
    [
        "pastor", "Pastor"
    ],
    [
        "treasurer", "Treasurer"
    ],
    [
        "dept_leader", "Department leader"
    ],
    [
        "member", "Member"
    ],
    [
        "viewer", "Viewer"
    ],
] as const;

const permissionRows = [
    [
        "people.read", "Read people"
    ],
    [
        "people.write", "Write people"
    ],
    [
        "org.read", "Read organization"
    ],
    [
        "org.write", "Write organization"
    ],
    [
        "events.read", "Read events"
    ],
    [
        "events.write", "Write events"
    ],
    [
        "resources.read", "Read resources"
    ],
    [
        "resources.write", "Write resources"
    ],
    [
        "tasks.read", "Read tasks"
    ],
    [
        "tasks.write", "Write tasks"
    ],
    [
        "finance.read", "Read finance"
    ],
    [
        "finance.write", "Write finance"
    ],
    [
        "documents.read", "Read documents"
    ],
    [
        "documents.write", "Write documents"
    ],
    [
        "news.read", "Read news"
    ],
    [
        "news.write", "Write news"
    ],
    [
        "discipleship.read", "Read discipleship"
    ],
    [
        "discipleship.write", "Write discipleship"
    ],
    [
        "missions.read", "Read missions"
    ],
    [
        "missions.write", "Write missions"
    ],
    [
        "reports.read", "Read reports"
    ],
    [
        "audit.read", "Read audit log"
    ],
] as const;

const allPermissionCodes = permissionRows.map(([code]) => code);

const leaderOps = [
    "people.read",
    "people.write",
    "org.read",
    "org.write",
    "events.read",
    "events.write",
    "resources.read",
    "resources.write",
    "tasks.read",
    "tasks.write",
    "documents.read",
    "documents.write",
    "news.read",
    "news.write",
    "discipleship.read",
    "discipleship.write",
    "missions.read",
    "missions.write",
];

const rolePermissionMap: Record<string, string[]> = {
    super_admin: allPermissionCodes,
    pastor: allPermissionCodes,
    treasurer: [
        "people.read",
        "org.read",
        "events.read",
        "finance.read",
        "finance.write",
        "documents.read",
        "news.read",
        "reports.read",
    ],
    dept_leader: leaderOps,
    member: [
        "people.read",
        "events.read",
        "tasks.read",
        "documents.read",
        "news.read",
        "discipleship.read",
    ],
    viewer: ["people.read", "events.read", "news.read"]
};

const upsertByCode = async (table : typeof memberStatuses | typeof roles | typeof permissions, rows : ReadonlyArray < readonly[string, string] >,) => {
    const stored: Record<string, { id: string; code: string; label: string }> = {};
    for (const [code, label] of rows) {
        const [existing] = await db.select().from(table).where(eq(table.code, code)).limit(1);
        if (existing) {
            stored[code] = existing;
            continue;
        }
        const [created] = await db.insert(table).values({code, label}).returning();
        stored[code] = created;
    }
    return stored;
};

const seedAccounts = async () => {
    const rows = [
        {
            name: "Cash",
            type: "cash" as const
        }, {
            name: "Bank",
            type: "bank" as const
        },
    ];
    for (const row of rows) {
        const [existing] = await db.select().from(financeAccounts).where(eq(financeAccounts.name, row.name)).limit(1);
        if (!existing) {
            await db.insert(financeAccounts).values(row);
        }
    }
};

const seedFunds = async () => {
    for (const name of["General", "Missions"]) {
        const [existing] = await db.select().from(funds).where(eq(funds.name, name)).limit(1);
        if (!existing) {
            await db.insert(funds).values({name});
        }
    }
};

const seedCategories = async () => {
    const rows = [
        {
            name: "Offering",
            direction: "in" as const
        }, {
            name: "Tithe",
            direction: "in" as const
        }, {
            name: "Rent",
            direction: "out" as const
        }, {
            name: "Utilities",
            direction: "out" as const
        },
    ];
    for (const row of rows) {
        const [existing] = await db.select().from(financeCategories).where(and(eq(financeCategories.name, row.name), eq(financeCategories.direction, row.direction),),).limit(1);
        if (!existing) {
            await db.insert(financeCategories).values(row);
        }
    }
};

const main = async () => {
    const statuses = await upsertByCode(memberStatuses, statusRows);
    const seededRoles = await upsertByCode(roles, roleRows);
    const seededPermissions = await upsertByCode(permissions, permissionRows);

    for (const [roleCode, codes] of Object.entries(rolePermissionMap)) {
        const role = seededRoles[roleCode];
        for (const code of codes) {
            const permission = seededPermissions[code];
            await db.insert(rolePermissions).values({roleId: role.id, permissionId: permission.id}).onConflictDoNothing();
        }
    }

    await seedAccounts();
    await seedFunds();
    await seedCategories();

    console.info(`Seeded ${
        Object.keys(statuses).length
    } statuses, ${
        Object.keys(seededRoles).length
    } roles.`,);
};

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
