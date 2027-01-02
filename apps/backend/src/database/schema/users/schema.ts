import { sql } from "drizzle-orm";
import { pgSchema, uuid, varchar, timestamp, uniqueIndex, index, pgEnum } from "drizzle-orm/pg-core";
export const authSchema = pgSchema("auth");

const verificationCodeAge = Number(process.env.VERIFICATION_CODE_AGE);
const resetCodeAge = Number(process.env.RESET_CODE_AGE);
export const authTokenTypeEnum = pgEnum("auth_token_type", ["access", "refresh"]);

export const userTable = authSchema.table(
    "users",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        name: varchar("name", { length: 100 }).notNull(),
        email: varchar("email", { length: 320 }).notNull(),
        passwordHash: varchar("password_hash", { length: 255 }),

        emailVerifiedAt: timestamp("email_verified_at", {
            precision: 6,
            withTimezone: true,
        }),

        verificationCodeHash: varchar("verification_code_hash", {
            length: 64,
        }),

        verificationCodeExpiresAt: timestamp("verification_code_expires_at", {
            precision: 6,
            withTimezone: true,
        }).default(sql.raw(`now() + make_interval(mins => ${verificationCodeAge})`)),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),

        updatedAt: timestamp("updated_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [uniqueIndex("users_email_unique").on(sql`lower(${table.email})`)],
);

export const authAccountTable = authSchema.table(
    "auth_accounts",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        userId: uuid("user_id")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "cascade",
            }),

        provider: varchar("provider", { length: 50 }).notNull(),

        providerAccountId: varchar("provider_account_id", {
            length: 255,
        }).notNull(),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),

        updatedAt: timestamp("updated_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        uniqueIndex("auth_accounts_provider_account_unique").on(table.provider, table.providerAccountId),
        index("auth_accounts_user_id_idx").on(table.userId),
    ],
);

export const twoFactorAuthTable = authSchema.table("two_factor_auth", {
    id: uuid("id")
        .primaryKey()
        .default(sql`uuidv7()`),

    userId: uuid("user_id")
        .notNull()
        .unique()
        .references(() => userTable.id, {
            onDelete: "cascade",
        }),

    secret: varchar("secret", { length: 255 }).notNull(),

    enabledAt: timestamp("enabled_at", {
        precision: 6,
        withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
        precision: 6,
        withTimezone: true,
    })
        .notNull()
        .defaultNow(),

    updatedAt: timestamp("updated_at", {
        precision: 6,
        withTimezone: true,
    })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export const recoveryCodeTable = authSchema.table(
    "recovery_codes",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        userId: uuid("user_id")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "cascade",
            }),

        codeHash: varchar("code_hash", { length: 64 }).notNull().unique(),

        usedAt: timestamp("used_at", {
            precision: 6,
            withTimezone: true,
        }),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [index("recovery_codes_user_id_idx").on(table.userId)],
);

export const tokenTable = authSchema.table(
    "tokens",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),

        type: authTokenTypeEnum("type").notNull(),

        userId: uuid("user_id")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "cascade",
            }),

        expiresAt: timestamp("expires_at", {
            precision: 6,
            withTimezone: true,
        }).notNull(),

        revokedAt: timestamp("revoked_at", {
            precision: 6,
            withTimezone: true,
        }),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [index("tokens_user_id_idx").on(table.userId)],
);

export const resetCodeTable = authSchema.table(
    "reset_codes",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        codeHash: varchar("code_hash", { length: 64 }).notNull().unique(),

        userId: uuid("user_id")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "cascade",
            }),

        expiresAt: timestamp("expires_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .default(sql.raw(`now() + make_interval(mins => ${resetCodeAge})`)),

        usedAt: timestamp("used_at", {
            precision: 6,
            withTimezone: true,
        }),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [index("reset_codes_user_id_idx").on(table.userId)],
);
