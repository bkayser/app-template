import "server-only";
import { db, schema } from "@/db";

/** Records a change. Call it from the src/lib function that makes the change, in the same code path. */
export async function audit(
  actorMemberId: number | null,
  entity: string,
  entityId: string | number,
  action: string,
  changes?: unknown,
): Promise<void> {
  await db.insert(schema.auditLog).values({
    actorMemberId,
    entity,
    entityId: String(entityId),
    action,
    changes: changes ?? null,
  });
}
