import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/")({ component: Landing });

function Landing() {
  return (
    <main className="mx-auto max-w-xl px-6 py-12 sm:py-20">
      <div className="rounded-3xl border border-teal-200 bg-teal-50 p-6 sm:p-10 dark:border-teal-900 dark:bg-teal-950">
        <h1 className="text-4xl font-bold tracking-tight text-teal-950 dark:text-teal-50">
          Assignment Tracker
        </h1>
        <p className="mt-4 text-lg text-teal-900 dark:text-teal-100">
          Keep your deadlines in one place and see what’s due next.
        </p>
        <ul className="mt-5 list-disc space-y-2 pl-5 text-teal-900 dark:text-teal-100">
          <li>Add and edit assignments with due dates.</li>
          <li>See deadlines within 24 hours highlighted in red.</li>
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-5 font-semibold">
          <Link to="/register" className="rounded-lg bg-teal-800 px-5 py-2.5 text-white hover:bg-teal-900">
            Sign up
          </Link>
          <Link to="/login" className="text-teal-900 underline underline-offset-4 dark:text-teal-100">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
