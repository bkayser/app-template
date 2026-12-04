import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const memberRole = pgEnum("member_role", ["member", "admin"]);
export const memberStatus = pgEnum("member_status", ["pending", "active", "removed"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/**
 * The app's own people table, and the invite-only gate: only an address on a member row
 * may sign in. Better Auth's `user` rows (auth-schema.ts) are joined to it by email.
 * Role and status live here, never in the auth tables or the session.
 */
export const members = pgTable(
  "members",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    /** Stored lowercase. */
    email: text("email").notNull().unique(),
    role: memberRole("role").notNull().default("member"),
    /** pending until the first sign-in, then active. removed blocks sign-in. */
    status: memberStatus("status").notNull().default("pending"),
    ...timestamps,
  },
  (t) => [check("members_email_lower", sql`${t.email} = lower(${t.email})`)],
);

/** Who changed what. Written by `audit()` in src/lib/audit.ts. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: serial("id").primaryKey(),
    actorMemberId: integer("actor_member_id").references(() => members.id),
    entity: text("entity").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").notNull(),
    changes: jsonb("changes"),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_log_entity_idx").on(t.entity, t.entityId)],
);

export * from "./auth-schema";
