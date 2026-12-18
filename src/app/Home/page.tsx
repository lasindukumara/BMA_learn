import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Home | Modern Next.js App",
  description:
    "Next.js 16 App Router page built with React Server Components, Suspense streaming, and Tailwind CSS v4.",
};

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

interface FeatureItem {
  title: string;
  description: string;
  icon: React.ElementType;
  tag: string;
}

const FEATURES: FeatureItem[] = [
  {
    title: "Server-First Architecture",
    description:
      "React Server Components render on the server by default with zero client-side JavaScript overhead for static sections.",
    icon: Terminal,
    tag: "RSC",
  },
  {
    title: "Streaming & PPR Ready",
    description:
      "Instant static shell delivery paired with granular Suspense boundaries for dynamic, personalized data islands.",
    icon: Zap,
    tag: "Streaming",
  },
  {
    title: "Explicit Async Request APIs",
    description:
      "Awaited route params and searchParams with type-safe metadata and clean server/client boundaries.",
    icon: ShieldCheck,
    tag: "Next.js 16",
  },
];

async function DynamicPipelineSection({ filter }: { filter: string }) {
  // Replace with your database query or cached fetch() call
  await new Promise((resolve) => setTimeout(resolve, 150));

  const items = [
    { id: "01", label: "Turbopack Production Bundler", status: "Active", category: "build" },
    { id: "02", label: "Partial Prerendering Shell", status: "Cached", category: "render" },
    { id: "03", label: "Server Action Mutations", status: "Ready", category: "data" },
  ].filter((item) => filter === "all" || item.category === filter);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="rounded-2xl bg-white/75 p-5 shadow-sm backdrop-blur-xl transition-transform duration-200 hover:-translate-y-0.5 dark:bg-zinc-900/65"
        >
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>#{item.id}</span>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-400">
              {item.status}
            </span>
          </div>
          <p className="mt-3 font-medium text-zinc-900 dark:text-zinc-100">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

function PipelineSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {[1, 2, 3].map((slot) => (
        <div
          key={slot}
          className="h-24 animate-pulse rounded-2xl bg-zinc-200/60 dark:bg-zinc-800/50"
        />
      ))}
    </div>
  );
}

export default async function HomePage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const activeFilter =
    typeof resolvedSearchParams.filter === "string" ? resolvedSearchParams.filter : "all";

  return (
    <main className="relative min-h-screen overflow-hidden bg-zinc-50 text-zinc-900 selection:bg-emerald-500/20 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Ambient Radial Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/15"
      />

      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        {/* Hero */}
        <section className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm backdrop-blur-md dark:bg-zinc-900/70 dark:text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Next.js 16 App Router • React Server Components</span>
          </div>

          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Build faster with a{" "}
            <span className="text-emerald-600 dark:text-emerald-400">server-first</span> page
            architecture.
          </h1>

          <p className="text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            A modular App Router page template featuring awaited request promises, Suspense
            streaming, and borderless glassmorphic surfaces across light and dark modes.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <span>Get Started</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="?filter=build"
              className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-5 py-3 text-sm font-medium text-zinc-800 shadow-sm backdrop-blur-md transition hover:bg-white dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Filter Build Stream</span>
            </Link>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="mt-16 grid gap-5 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-3xl bg-white/70 p-7 shadow-sm backdrop-blur-xl transition-colors duration-200 hover:bg-white/90 dark:bg-zinc-900/55 dark:hover:bg-zinc-900/80"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                    {feature.tag}
                  </span>
                </div>
                <h2 className="mt-5 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {feature.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </section>

        {/* Streaming Async Section */}
        <section className="mt-14 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              Runtime Pipeline ({activeFilter})
            </h2>
            {activeFilter !== "all" && (
              <Link
                href="/"
                className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
              >
                Reset filter
              </Link>
            )}
          </div>

          <Suspense key={activeFilter} fallback={<PipelineSkeleton />}>
            <DynamicPipelineSection filter={activeFilter} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}