import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

import { Spinner, buttonClass } from "#/components/spinner";
import { createAssignment, deleteAssignment, editAssignment, getAssignments } from "#/lib/assignments";

export const Route = createFileRoute("/_auth/dashboard")({
  loader: async ({ context }) => {
    const assignments = await getAssignments();
    return { user: context.user, assignments };
  },
  component: Dashboard,
});

const inputClass =
  "block w-full border border-neutral-300 dark:border-neutral-700 px-3 py-2 bg-transparent";

const dayInMs = 24 * 60 * 60 * 1000;

function localDateInput(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function Dashboard() {
  const { user, assignments } = Route.useLoaderData();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<{ id: number; title: string; dueDate: string } | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const dirty = !editing || title.trim() !== editing.title.trim() || dueDate !== editing.dueDate;

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setDueDate("");
  }

  function startEditing(assignment: (typeof assignments)[number]) {
    const localDueDate = localDateInput(new Date(assignment.dueDate));
    setEditing({ id: assignment.id, title: assignment.title, dueDate: localDueDate });
    setTitle(assignment.title);
    setDueDate(localDueDate);
    setError("");
  }

  async function onSave(e: React.SubmitEvent) {
    e.preventDefault();
    if (pending || !dirty || !title.trim() || !dueDate) return;
    setPending(true);
    setError("");
    try {
      const original = assignments.find((assignment) => assignment.id === editing?.id);
      const date = editing && original && dueDate === editing.dueDate
        ? new Date(original.dueDate)
        : new Date(dueDate);
      const data = { title, dueDate: date.toISOString() };
      if (editing) {
        await editAssignment({ data: { ...data, id: editing.id } });
      } else {
        await createAssignment({ data });
      }
      resetForm();
      await router.invalidate();
    } catch {
      setError("Could not save the assignment. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function onDelete(id: number) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await deleteAssignment({ data: id });
      if (editing?.id === id) resetForm();
      await router.invalidate();
    } catch {
      setError("Could not delete the assignment. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="p-8 max-w-md space-y-6">
      <h1 className="text-4xl font-bold">Welcome, {user.name}</h1>

      <form onSubmit={onSave} className="space-y-3">
        <h2 className="text-2xl font-semibold">{editing ? "Edit assignment" : "New assignment"}</h2>
        <input
          className={inputClass}
          placeholder="Title"
          aria-label="Assignment title"
          disabled={pending}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          className={inputClass}
          type="datetime-local"
          aria-label="Due date"
          disabled={pending}
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          required
        />
        <button disabled={pending || !dirty || !title.trim() || !dueDate} className={buttonClass}>
          {pending && <Spinner />}
          {editing ? "Update assignment" : "Add assignment"}
        </button>
        {editing && (
          <button type="button" disabled={pending} className={`${buttonClass} ml-2`}
            onClick={() => { resetForm(); setError(""); }}>
            Cancel
          </button>
        )}
      </form>
      {error && <p role="alert" className="text-red-700 dark:text-red-400">{error}</p>}

      <section className="space-y-2">
        <h2 className="text-2xl font-semibold">Your assignments</h2>
        {assignments.length === 0 ? (
          <p>No assignments yet.</p>
        ) : (
          <ul className="space-y-1">
            {assignments.map((a) => {
              const due = new Date(a.dueDate);
              const remaining = now === null ? Infinity : due.getTime() - now;
              const urgent = remaining > 0 && remaining <= dayInMs;
              return (
                <li key={a.id} className="flex items-center justify-between gap-2 border-b border-neutral-200 py-2 dark:border-neutral-800">
                  <div className="min-w-0 wrap-break-word">
                    <span className="font-medium">{a.title}</span>
                    <p className={urgent ? "text-red-700 dark:text-red-400" : undefined}>
                      Due <time dateTime={due.toISOString()} suppressHydrationWarning>{due.toLocaleString()}</time>
                      {urgent && " · Due soon"}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" className="rounded p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800"
                      aria-label={`Edit ${a.title}`} disabled={pending} onClick={() => startEditing(a)}>
                      <FiEdit2 aria-hidden="true" />
                    </button>
                    <button type="button" className="rounded p-2 text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-neutral-800"
                      aria-label={`Delete ${a.title}`} disabled={pending} onClick={() => void onDelete(a.id)}>
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
