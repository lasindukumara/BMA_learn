'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  Home,
  LayoutDashboard,
  Search,
} from 'lucide-react';

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-float {
          animation: float 3.2s ease-in-out infinite;
        }
        .animate-fade-up {
          opacity: 0;
          animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <div className="w-full max-w-md text-center">
        {/* Flat Academy Badge with Pulse Dot */}
        <div
          style={{ animationDelay: '0ms' }}
          className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-400"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
          </span>
          <span>BrightMinds Academy</span>
        </div>

        {/* Floating Icon + Solid 404 */}
        <div
          style={{ animationDelay: '80ms' }}
          className="animate-fade-up mt-8 flex flex-col items-center"
        >
          <div className="animate-float flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <GraduationCap className="h-8 w-8" />
          </div>

          <h1 className="mt-5 text-7xl font-extrabold tracking-tight text-blue-600 dark:text-blue-400">
            404
          </h1>
        </div>

        {/* Clean Message */}
        <div
          style={{ animationDelay: '160ms' }}
          className="animate-fade-up mt-3 space-y-2"
        >
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Page not found
          </h2>
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            This lesson, course, or resource doesn&apos;t exist or may have been moved.
          </p>
        </div>

        {/* Flat Search Input */}
        <form
          onSubmit={handleSearch}
          style={{ animationDelay: '240ms' }}
          className="animate-fade-up mt-7"
        >
          <div className="flex items-center rounded-xl bg-slate-100 p-1 transition-colors focus-within:bg-slate-200/70 dark:bg-slate-900 dark:focus-within:bg-slate-800/90">
            <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses or modules..."
              aria-label="Search courses or modules"
              className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-transform duration-150 hover:bg-blue-700 active:scale-95 dark:bg-blue-500 dark:hover:bg-blue-400"
            >
              Search
            </button>
          </div>
        </form>

        {/* Flat Navigation Buttons */}
        <div
          style={{ animationDelay: '320ms' }}
          className="animate-fade-up mt-6 space-y-2.5"
        >
          <Link
            href="/"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            <Home className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5" />
            <span>Go to Homepage</span>
          </Link>

          <div className="grid grid-cols-3 gap-2">
            <Link
              href="/dashboard"
              className="group flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-medium text-slate-700 transition-all duration-150 hover:bg-slate-200/80 active:scale-[0.98] dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-blue-600 transition-transform duration-150 group-hover:scale-110 dark:text-blue-400" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/courses"
              className="group flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-medium text-slate-700 transition-all duration-150 hover:bg-slate-200/80 active:scale-[0.98] dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600 transition-transform duration-150 group-hover:scale-110 dark:text-blue-400" />
              <span>Courses</span>
            </Link>

            <button
              type="button"
              onClick={() => router.back()}
              className="group flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-medium text-slate-700 transition-all duration-150 hover:bg-slate-200/80 active:scale-[0.98] dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-slate-500 transition-transform duration-150 group-hover:-translate-x-0.5 dark:text-slate-400" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}