import { createServerFn } from "@tanstack/react-start";
import { and, eq } from "drizzle-orm";

import { db } from "#/db";
import { assignments } from "#/db/schema";
import { requireUserId } from "#/lib/session.server";

export const getAssignments = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUserId();
  return db
    .select()
    .from(assignments)
    .where(eq(assignments.userId, userId))
    .orderBy(assignments.dueDate);
});

export const createAssignment = createServerFn({ method: "POST" })
  .validator(validateAssignment)
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    await db.insert(assignments).values({
      title: data.title,
      dueDate: new Date(data.dueDate),
      userId,
    });
  });

function validateAssignment(data: { title: string; dueDate: string }) {
  if (typeof data?.title !== "string" || !data.title.trim()) {
    throw new Error("Enter an assignment title.");
  }
  if (typeof data.dueDate !== "string" || !Number.isFinite(Date.parse(data.dueDate))) {
    throw new Error("Enter a valid due date.");
  }
  return { title: data.title.trim(), dueDate: data.dueDate };
}

function validateId(id: number) {
  if (!Number.isInteger(id) || id < 1 || id > 2_147_483_647) {
    throw new Error("Invalid assignment ID.");
  }
  return id;
}

export const editAssignment = createServerFn({ method: "POST" })
  .validator((data: { id: number; title: string; dueDate: string }) => ({
    ...validateAssignment(data),
    id: validateId(data.id),
  }))
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const [updated] = await db.update(assignments)
      .set({ title: data.title, dueDate: new Date(data.dueDate) })
      .where(and(eq(assignments.id, data.id), eq(assignments.userId, userId)))
      .returning({ id: assignments.id });
    if (!updated) throw new Error("Assignment not found.");
  });

export const deleteAssignment = createServerFn({ method: "POST" })
  .validator(validateId)
  .handler(async ({ data: id }) => {
    const userId = await requireUserId();
    await db.delete(assignments)
      .where(and(eq(assignments.id, id), eq(assignments.userId, userId)));
  });
