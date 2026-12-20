"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="py-20">
      <h1 className="display text-4xl sm:text-6xl">This page didn&apos;t load.</h1>
      <p className="mb-8 mt-4 max-w-prose text-lg">The problem is on our side. Your saved workload is still in this browser.</p>
      <button type="button" className="btn btn-primary" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
