"use client";

import React, { Suspense, useMemo, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import {
  Search,
  BookOpen,
  Star,
  Users,
  CheckCircle2,
  X,
  PlayCircle,
  SlidersHorizontal,
  ArrowUpRight,
  GraduationCap,
  ChevronDown,
  RotateCcw,
  Lock,
  Compass,
  SearchX,
  Loader2,
} from "lucide-react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { useGetUsersAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import { useGetHeroDataQuery } from "@/redux/features/layout/layout";

interface CategoryItem {
  _id: string;
  title?: string;
  name?: string;
}

interface CourseItem {
  _id: string;
  name: string;
  description?: string;
  categories?: string | { _id?: string; title?: string; name?: string };
  thumbnail?: {
    url?: string;
  };
  tags?: string;
  level?: string;
  ratings?: number;
  purchased?: number;
  courseData?: unknown[];
  createdAt?: string;
}

type EnrolledCourseEntry =
  | string
  | {
      _id?: string;
      courseId?: string;
    };

type SortOption = "newest" | "rating" | "popular" | "title-asc";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

const normalizeSlug = (value: string) =>
  value.toLowerCase().trim().replace(/[-_]+/g, " ");

const MyCoursesContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialQuery = searchParams?.get("title") || "";

  const { user } = useSelector((state: any) => state.auth);
  const { data: coursesResponse, isLoading } = useGetUsersAllCoursesQuery(
    undefined,
    { skip: !user }
  );
  const { data: categoriesResponse } = useGetHeroDataQuery("Categories");

  const [searchQuery, setSearchQuery] = useState(
    initialQuery ? normalizeSlug(initialQuery) : ""
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Map category ObjectIds -> readable titles from getLayout/Categories
  const categoryNameById = useMemo(() => {
    const rawCategories: CategoryItem[] =
      categoriesResponse?.layout?.categories ||
      categoriesResponse?.categories ||
      [];

    const map = new Map<string, string>();
    rawCategories.forEach((cat) => {
      const label = (cat.title || cat.name || "").trim();
      if (cat._id && label) {
        map.set(String(cat._id), label);
      }
    });
    return map;
  }, [categoriesResponse]);

  const resolveCategoryName = useCallback(
    (category?: CourseItem["categories"]): string => {
      if (!category) return "";

      if (typeof category === "object") {
        const directLabel = (category.title || category.name || "").trim();
        if (directLabel) return directLabel;
        if (category._id) {
          return categoryNameById.get(String(category._id)) || "";
        }
        return "";
      }

      const trimmed = category.trim();
      if (!trimmed) return "";

      const mapped = categoryNameById.get(trimmed);
      if (mapped) return mapped;

      // Avoid leaking raw MongoDB ObjectIds into UI while layout data loads or if deleted
      if (OBJECT_ID_REGEX.test(trimmed)) return "";

      return trimmed;
    },
    [categoryNameById]
  );

  const allCourses: CourseItem[] = useMemo(() => {
    if (!coursesResponse) return [];
    return Array.isArray(coursesResponse)
      ? coursesResponse
      : coursesResponse.courses || [];
  }, [coursesResponse]);

  // Match Profile.tsx logic: supports string IDs as well as { courseId } / { _id } objects
  const enrolledCourseIds = useMemo(() => {
    const rawList: EnrolledCourseEntry[] = Array.isArray(user?.courses)
      ? user.courses
      : [];

    return new Set(
      rawList
        .map((userCourse) =>
          typeof userCourse === "string"
            ? userCourse
            : userCourse?.courseId || userCourse?._id
        )
        .filter((id): id is string => Boolean(id))
        .map((id) => String(id))
    );
  }, [user]);

  const enrolledCourses: CourseItem[] = useMemo(() => {
    if (!user || enrolledCourseIds.size === 0) return [];
    return allCourses.filter((course) =>
      enrolledCourseIds.has(String(course._id))
    );
  }, [user, allCourses, enrolledCourseIds]);

  // Derive category tabs strictly from the user's enrolled courses (resolved titles)
  const categories: string[] = useMemo(() => {
    const derived = Array.from(
      new Set(
        enrolledCourses
          .map((c) => resolveCategoryName(c.categories))
          .filter((cat): cat is string => Boolean(cat))
      )
    );
    return ["All", ...derived];
  }, [enrolledCourses, resolveCategoryName]);

  // Sync URL ?title= parameter with category or search input
  useEffect(() => {
    const param = searchParams?.get("title");
    if (!param) return;

    const normalized = normalizeSlug(param);
    const matchedCategory = categories.find(
      (cat) => cat !== "All" && normalizeSlug(cat) === normalized
    );

    if (matchedCategory) {
      setSelectedCategory(matchedCategory);
      setSearchQuery("");
    } else {
      setSelectedCategory("All");
      setSearchQuery(normalized);
    }
  }, [searchParams, categories]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const filtered = enrolledCourses.filter((course) => {
      const resolvedCategory = resolveCategoryName(course.categories);

      if (
        selectedCategory !== "All" &&
        normalizeSlug(resolvedCategory) !== normalizeSlug(selectedCategory)
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          course.name,
          resolvedCategory,
          course.tags,
          course.level,
          course.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return (b.ratings || 0) - (a.ratings || 0);
        case "popular":
          return (b.purchased || 0) - (a.purchased || 0);
        case "title-asc":
          return a.name.localeCompare(b.name);
        case "newest":
        default:
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
      }
    });
  }, [enrolledCourses, selectedCategory, searchQuery, sortBy, resolveCategoryName]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    if (pathname && searchParams?.get("title")) {
      router.replace(pathname, { scroll: false });
    }
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setSortBy("newest");
    if (pathname && searchParams?.get("title")) {
      router.replace(pathname, { scroll: false });
    }
  };

  const hasActiveFilters =
    selectedCategory !== "All" || searchQuery.trim() !== "";

  const showControls = Boolean(user) && !isLoading && enrolledCourses.length > 0;

  const totalLectures = enrolledCourses.reduce(
    (sum, course) => sum + (course.courseData?.length || 0),
    0
  );

  return (
    <main className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Page Hero Header */}
      <section className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-200 dark:border-zinc-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-9">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/25">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Student Learning Library</span>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  My Courses
                </h1>
                {user && !isLoading && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white text-zinc-700 border border-zinc-200 dark:bg-[#14171C] dark:text-zinc-300 dark:border-zinc-800">
                    {filteredCourses.length}{" "}
                    {filteredCourses.length === 1 ? "Course" : "Courses"}
                  </span>
                )}
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl">
                Pick up right where you left off across your enrolled modules
                and lectures.
              </p>
            </div>

            {/* Secondary Header Metrics & Catalog Action */}
            {user && !isLoading && (
              <div className="flex flex-wrap items-center gap-3">
                {enrolledCourses.length > 0 && (
                  <div className="flex items-center divide-x divide-zinc-200 dark:divide-zinc-800 rounded-xl bg-white dark:bg-[#14171C] border border-zinc-200 dark:border-zinc-800 px-3.5 py-2">
                    <div className="pr-3.5">
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Enrolled
                      </p>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {enrolledCourses.length}
                      </p>
                    </div>
                    <div className="pl-3.5">
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Total Lectures
                      </p>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {totalLectures}
                      </p>
                    </div>
                  </div>
                )}

                <Link
                  href="/Courses"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-[#1A1E25] hover:border-zinc-300 dark:hover:border-zinc-700 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111318]"
                >
                  <span>Browse Catalog</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search, Sort & Category Filter Toolbar */}
        {showControls && (
          <div className="rounded-2xl bg-white dark:bg-[#14171C] border border-zinc-200/90 dark:border-zinc-800/90 p-4 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Search Input */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, topic, or tag..."
                  aria-label="Search enrolled courses"
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 border border-zinc-200 dark:border-zinc-800 focus:bg-white dark:focus:bg-[#111318] focus:border-emerald-500 dark:focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sort & Reset Controls */}
              <div className="flex items-center gap-2.5">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-[#F4F3EF] dark:bg-[#1A1E25] hover:bg-zinc-200/80 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}

                <div className="relative flex-1 sm:flex-initial">
                  <SlidersHorizontal className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 pointer-events-none" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort enrolled courses"
                    className="w-full sm:w-48 appearance-none pl-9 pr-9 py-2.5 rounded-xl text-sm bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 focus:bg-white dark:focus:bg-[#111318] focus:border-emerald-500 dark:focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="rating">Sort: Top Rated</option>
                    <option value="popular">Sort: Most Enrolled</option>
                    <option value="title-asc">Sort: Title A–Z</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Category Filter Strip (only shown when 2+ categories exist) */}
            {(categories.length > 2 || selectedCategory !== "All") && (
              <div className="pt-3.5 border-t border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                <div
                  className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
                  role="tablist"
                  aria-label="Enrolled course categories"
                >
                  {categories.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleCategorySelect(category)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#14171C] ${
                          active
                            ? "bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-950"
                            : "bg-[#F4F3EF] text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-900 dark:bg-[#1A1E25] dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Content States */}
        {!user ? (
          <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#14171C] p-8 sm:p-12 text-center max-w-lg mx-auto my-8 shadow-xs">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-500/25">
              <Lock className="w-5 h-5" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Student Access Required
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Sign in to view your enrolled courses
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Access your active coursework, lecture recordings, and saved
              progress from your student account.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#14171C]"
              >
                Sign In
              </Link>
              <Link
                href="/Courses"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-[#FAF9F6] dark:bg-[#1A1E25] border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#14171C]"
              >
                <span>Browse Courses</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#14171C] overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-zinc-200/80 dark:bg-[#1B1F27]" />
                <div className="p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-24 rounded-full bg-zinc-200/80 dark:bg-[#1B1F27]" />
                    <div className="h-4 w-10 rounded-md bg-zinc-200/80 dark:bg-[#1B1F27]" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 w-11/12 rounded-md bg-zinc-200/80 dark:bg-[#1B1F27]" />
                    <div className="h-4 w-2/3 rounded-md bg-zinc-200/80 dark:bg-[#1B1F27]" />
                  </div>
                  <div className="flex gap-4 pt-1">
                    <div className="h-3.5 w-20 rounded-md bg-zinc-200/80 dark:bg-[#1B1F27]" />
                    <div className="h-3.5 w-24 rounded-md bg-zinc-200/80 dark:bg-[#1B1F27]" />
                  </div>
                  <div className="pt-4 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between">
                    <div className="h-4 w-24 rounded-md bg-zinc-200/80 dark:bg-[#1B1F27]" />
                    <div className="h-9 w-28 rounded-xl bg-zinc-200/80 dark:bg-[#1B1F27]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : enrolledCourses.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#14171C] p-8 sm:p-12 text-center max-w-lg mx-auto my-8 shadow-xs">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#F4F3EF] dark:bg-[#1B1F27] text-zinc-600 dark:text-zinc-300 flex items-center justify-center border border-zinc-200/80 dark:border-zinc-800">
              <Compass className="w-5 h-5" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              No Enrollments Yet
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              You have not enrolled in any courses yet
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Explore the full catalog to enroll in structured modules and track
              your learning here.
            </p>
            <Link
              href="/Courses"
              className="mt-6 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#14171C]"
            >
              <span>Browse Courses</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#14171C] p-8 sm:p-12 text-center max-w-lg mx-auto my-8 shadow-xs">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#F4F3EF] dark:bg-[#1B1F27] text-zinc-600 dark:text-zinc-300 flex items-center justify-center border border-zinc-200/80 dark:border-zinc-800">
              <SearchX className="w-5 h-5" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              No Results
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              No enrolled courses match your filters
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Try clearing your search keywords or switching categories to see
              your full library.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#14171C]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const lessonCount = course.courseData?.length || 0;
              const rating =
                typeof course.ratings === "number"
                  ? course.ratings.toFixed(1)
                  : "0.0";
              const categoryLabel =
                resolveCategoryName(course.categories) || "General";

              return (
                <article
                  key={course._id}
                  className="group rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#14171C] shadow-xs hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
                >
                  {/* Thumbnail Frame */}
                  <Link
                    href={`/Course/${course._id}`}
                    className="relative aspect-video w-full bg-[#F4F3EF] dark:bg-[#111318] overflow-hidden block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
                  >
                    {course.thumbnail?.url ? (
                      <img
                        src={course.thumbnail.url}
                        alt={course.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500 gap-2">
                        <div className="p-3 rounded-xl bg-zinc-200/70 dark:bg-[#1B1F27]">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <span className="text-[11px] font-medium uppercase tracking-wider">
                          Course Module
                        </span>
                      </div>
                    )}

                    {/* Subtle Hover Scrim + Play Indicator */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#0D0F12]/0 group-hover:bg-[#0D0F12]/25 transition-colors duration-200 flex items-center justify-center"
                    >
                      <span className="opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 p-2.5 rounded-full bg-white/95 dark:bg-[#14171C]/95 text-emerald-600 dark:text-emerald-400 shadow-md">
                        <PlayCircle className="w-6 h-6" />
                      </span>
                    </div>

                    {/* Top Left Level Tag */}
                    {course.level && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FAF9F6]/90 dark:bg-[#0D0F12]/85 text-zinc-800 dark:text-zinc-100 backdrop-blur-md ring-1 ring-inset ring-zinc-900/10 dark:ring-white/10 shadow-xs">
                        {course.level}
                      </span>
                    )}

                    {/* Top Right Enrolled Badge */}
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-600/95 text-white backdrop-blur-md shadow-xs inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Enrolled
                    </span>
                  </Link>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 truncate max-w-[70%]">
                        {categoryLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {rating}
                      </span>
                    </div>

                    <Link
                      href={`/Course/${course._id}`}
                      className="mt-3 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md"
                    >
                      <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                        {course.name}
                      </h2>
                    </Link>

                    <div className="mt-3.5 mb-5 flex items-center flex-wrap gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                        {lessonCount}{" "}
                        {lessonCount === 1 ? "Lecture" : "Lectures"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                        {course.purchased || 0} Enrolled
                      </span>
                    </div>

                    {/* Footer Access Status & Primary Action */}
                    <div className="mt-auto pt-4 border-t border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Active Access
                      </span>

                      <Link
                        href={`/Course/${course._id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#14171C]"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Continue</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

const MyCoursesPage = () => {
  return (
    <>
      <Header activeItem={2} />
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] flex flex-col items-center justify-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-600 dark:text-emerald-400" />
            <span className="font-medium">Loading your courses...</span>
          </div>
        }
      >
        <MyCoursesContent />
      </Suspense>
    </>
  );
};

export default MyCoursesPage;
