import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-20">
      <h1 className="display text-4xl sm:text-6xl">There&apos;s no report here.</h1>
      <p className="mb-8 mt-4 max-w-prose text-lg">Check the link for a missing character, or make a new report.</p>
      <Link href="/" className="btn btn-primary">
        Check my LLM bill
      </Link>
    </section>
  );
}
