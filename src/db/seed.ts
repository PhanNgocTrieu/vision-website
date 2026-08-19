import {neon} from "@neondatabase/serverless";
import {drizzle} from "drizzle-orm/neon-http";
import {and, eq} from "drizzle-orm";

import {
    PERMISSION_ROWS,
    ROLE_PERMISSION_MAP,
    ROLE_ROWS,
} from "../server/access-policy";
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

const roleRows = ROLE_ROWS;
const permissionRows = PERMISSION_ROWS;
const rolePermissionMap = ROLE_PERMISSION_MAP;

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
