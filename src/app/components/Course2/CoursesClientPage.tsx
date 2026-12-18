"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiBookOpen,
  FiRefreshCw,
  FiSearch,
  FiSliders,
  FiX,
} from "react-icons/fi";
import { useGetUsersAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import { useGetHeroDataQuery } from "@/redux/features/layout/layout";
import Heading from "@/app/utils/Heading";
import Header from "../Header";
import Loader from "../Loader/Loader";
import CourseCard from "./CourseCard";
import { CoursePrice, getCoursePricing } from "@/app/utils/coursePricing";

interface CourseItem {
  _id: string;
  name: string;
  categories?: string;
  thumbnail?: {
    url?: string;
  };
  ratings: number;
  purchased: number;
  price: number | CoursePrice;
  monthlyPlan?: boolean;
  estimatedPrice?: number;
  courseData?: unknown[];
}

interface CategoryItem {
  _id?: string;
  title?: string;
}

type SortOption =
  | "default"
  | "popular"
  | "rating"
  | "price-asc"
  | "price-desc";

const CoursesContent: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlSearch = searchParams?.get("title")?.trim() ?? "";

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetUsersAllCoursesQuery(undefined, {});
  const { data: categoriesData } = useGetHeroDataQuery("Categories", {});

  // UI-only state
  const [route, setRoute] = useState("Login");
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [sortBy, setSortBy] = useState<SortOption>("default");

  // Keep search input in sync if the URL query param changes externally
  useEffect(() => {
    setSearchQuery(urlSearch);
  }, [urlSearch]);

  // Guard API payloads
  const allCourses = useMemo<CourseItem[]>(() => {
    return Array.isArray(data?.courses) ? data.courses : [];
  }, [data]);

  const categories = useMemo<string[]>(() => {
    const raw: CategoryItem[] = Array.isArray(categoriesData?.layout?.categories)
      ? categoriesData.layout.categories
      : [];

    const unique = new Set<string>();
    raw.forEach((item) => {
      const title = item?.title?.trim();
      if (title) unique.add(title);
    });
    return Array.from(unique);
  }, [categoriesData]);

  // Precompute counts per category for filter pill badges
  const categoryCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = { All: allCourses.length };
    allCourses.forEach((course) => {
      const key = course?.categories?.trim();
      if (key) {
        counts[key] = (counts[key] ?? 0) + 1;
      }
    });
    return counts;
  }, [allCourses]);

  // Derive filtered and sorted courses without extra state/effect cycles
  const filteredCourses = useMemo<CourseItem[]>(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    const matched = allCourses.filter((course) => {
      if (category !== "All") {
        const courseCat = course?.categories?.trim().toLowerCase() ?? "";
        if (courseCat !== category.toLowerCase()) return false;
      }

      if (normalizedSearch) {
        const nameMatch = (course?.name ?? "")
          .toLowerCase()
          .includes(normalizedSearch);
        const categoryMatch = (course?.categories ?? "")
          .toLowerCase()
          .includes(normalizedSearch);
        if (!nameMatch && !categoryMatch) return false;
      }

      return true;
    });

    if (sortBy === "default") return matched;

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case "popular":
          return (Number(b?.purchased) || 0) - (Number(a?.purchased) || 0);
        case "rating":
          return (Number(b?.ratings) || 0) - (Number(a?.ratings) || 0);
        case "price-asc":
          return getCoursePricing(a).amount - getCoursePricing(b).amount;
        case "price-desc":
          return getCoursePricing(b).amount - getCoursePricing(a).amount;
        default:
          return 0;
      }
    });
  }, [allCourses, category, searchQuery, sortBy]);

  const hasActiveFilters =
    category !== "All" || searchQuery.trim().length > 0 || sortBy !== "default";

  const handleResetFilters = () => {
    setCategory("All");
    setSearchQuery("");
    setSortBy("default");
    if (urlSearch && pathname) {
      router.replace(pathname);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    if (urlSearch && pathname) {
      router.replace(pathname);
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <Heading
        title="All Courses - BrightMinds Academy"
        description="BrightMinds Academy is a programming and technology learning community."
        keywords="programming community, coding skills, expert insights, collaboration, growth"
      />

      <Header
        route={route}
        setRoute={setRoute}
        open={open}
        setOpen={setOpen}
        activeItem={1}
      />

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {isError ? (
          <div className="mx-auto my-12 max-w-md rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
              <FiAlertCircle size={22} aria-hidden="true" />
            </div>
            <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              Unable to load courses
            </h1>
            <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
              Something went wrong while fetching the course catalog. Please try
              again.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => router.push("/")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                <FiArrowLeft size={16} aria-hidden="true" />
                Back to Home
              </button>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#37a39a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2f8f87] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FiRefreshCw
                  size={16}
                  className={isFetching ? "animate-spin" : ""}
                  aria-hidden="true"
                />
                {isFetching ? "Retrying..." : "Retry"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                    All Courses
                  </h1>
                  <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#37a39a] dark:bg-teal-950/60">
                    {filteredCourses.length} of {allCourses.length}
                  </span>
                </div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Explore courses across categories and filter by topic,
                  popularity, or price.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  >
                    <FiX size={15} aria-hidden="true" />
                    Reset Filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  aria-label="Refresh course list"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <FiRefreshCw
                    size={15}
                    className={isFetching ? "animate-spin text-[#37a39a]" : ""}
                    aria-hidden="true"
                  />
                  Refresh
                </button>
              </div>
            </div>

            {/* Search, Sort & Category Filter Panel */}
            <section
              aria-label="Course filters"
              className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-5"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                {/* Search Input */}
                <div className="relative flex-1 md:max-w-md">
                  <FiSearch
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search courses by title or category..."
                    aria-label="Search courses"
                    className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-neutral-950"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Clear search query"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                    >
                      <FiX size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="course-sort"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
                  >
                    <FiSliders size={14} aria-hidden="true" />
                    Sort
                  </label>
                  <select
                    id="course-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="cursor-pointer rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100"
                  >
                    <option value="default">Featured</option>
                    <option value="popular">Most Popular</option>
                    <option value="rating">Highest Rated</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Category Pills */}
              <div className="mt-4 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Categories
                </p>
                <div
                  role="group"
                  aria-label="Filter courses by category"
                  className="flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    aria-pressed={category === "All"}
                    onClick={() => setCategory("All")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      category === "All"
                        ? "bg-[#37a39a] text-white shadow-xs"
                        : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#37a39a]/50 hover:text-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300 dark:hover:border-[#37a39a]/50 dark:hover:text-[#37a39a]"
                    }`}
                  >
                    <span>All</span>
                    <span
                      className={`font-mono text-[11px] ${
                        category === "All"
                          ? "text-white/85"
                          : "text-neutral-400 dark:text-neutral-500"
                      }`}
                    >
                      {categoryCounts.All ?? 0}
                    </span>
                  </button>

                  {categories.map((catTitle) => {
                    const isActive = category === catTitle;
                    const count = categoryCounts[catTitle] ?? 0;

                    return (
                      <button
                        key={catTitle}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setCategory(catTitle)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? "bg-[#37a39a] text-white shadow-xs"
                            : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#37a39a]/50 hover:text-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300 dark:hover:border-[#37a39a]/50 dark:hover:text-[#37a39a]"
                        }`}
                      >
                        <span>{catTitle}</span>
                        <span
                          className={`font-mono text-[11px] ${
                            isActive
                              ? "text-white/85"
                              : "text-neutral-400 dark:text-neutral-500"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Course Grid or Empty State */}
            {filteredCourses.length === 0 ? (
              <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-12 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-[#37a39a] dark:bg-teal-950/60">
                  <FiBookOpen size={22} aria-hidden="true" />
                </div>
                <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                  {searchQuery.trim()
                    ? `No courses matching "${searchQuery.trim()}"`
                    : "No courses found in this category"}
                </h2>
                <p className="mt-1 max-w-md text-sm text-neutral-500 dark:text-neutral-400">
                  {hasActiveFilters
                    ? "Try adjusting your search keywords, switching categories, or clearing active filters."
                    : "Courses will appear here once they are published."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#37a39a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2f8f87]"
                  >
                    Show All Courses
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredCourses.map((course, index) => (
                  <CourseCard item={course} key={course._id || index} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

const Page: React.FC = () => {
  return (
    <Suspense fallback={<Loader />}>
      <CoursesContent />
    </Suspense>
  );
};

export default Page;