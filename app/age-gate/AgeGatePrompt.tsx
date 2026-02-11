"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type AgeGatePromptProps = {
  nextPath: string;
};

export default function AgeGatePrompt({ nextPath }: AgeGatePromptProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "working" | "rejected">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setStatus("working");
    setError(null);

    try {
      const response = await fetch("/api/age-gate/verify", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Age gate verification failed (${response.status})`);
      }

      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      console.error(err);
      setStatus("idle");
      setError("Could not verify age. Please try again.");
    }
  };

  const handleReject = () => {
    setStatus("rejected");
    setError(null);
  };

  return (
    <section className="min-h-[70vh] flex items-center justify-center py-10">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 dark:text-white">
        {status !== "rejected" ? (
          <>
            <h1 className="text-2xl font-semibold">Are you 21 years of age or older?</h1>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              You must be 21+ to enter this site.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleConfirm}
                disabled={status === "working"}
                className="inline-flex items-center justify-center rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              >
                {status === "working" ? "Verifying..." : "Yes, Enter"}
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
              >
                No
              </button>
            </div>
            {error ? (
              <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
            ) : null}
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold">Access Restricted</h1>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              This site is restricted to users 21 years of age or older.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
