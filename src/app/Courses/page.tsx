"use client";

import React, { Suspense, useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import {
  Search,
  BookOpen,
  Star,
  Users,
  ArrowUpRight,
  CheckCircle2,
  X,
  PlayCircle,
  SlidersHorizontal,
} from "lucide-react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { useGetUsersAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import { useGetHeroDataQuery } from "@/redux/features/layout/layout";

interface CourseItem {
  _id: string;
  name: string;
  description?: string;
  categories?: string;
  price: number;
  estimatedPrice?: number;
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

type SortOption = "newest" | "rating" | "popular" | "price-asc";
type ScopeTab = "all" | "enrolled";

const normalizeSlug = (value: string) =>
  value.toLowerCase().trim().replace(/[-_]+/g, " ");

const CoursesCatalogContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialQuery = searchParams?.get("title") || "";

  const { user } = useSelector((state: any) => state.auth);
  const { data: coursesResponse, isLoading } = useGetUsersAllCoursesQuery(
    undefined,
    {}
  );
  const { data: categoriesResponse } = useGetHeroDataQuery("Categories", {});

  const [searchQuery, setSearchQuery] = useState(
    initialQuery ? normalizeSlug(initialQuery) : ""
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [scope, setScope] = useState<ScopeTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const courses: CourseItem[] = useMemo(() => {
    if (!coursesResponse) return [];
    return Array.isArray(coursesResponse)
      ? coursesResponse
      : coursesResponse.courses || [];
  }, [coursesResponse]);

  const categories: string[] = useMemo(() => {
    const layoutCategories: string[] =
      categoriesResponse?.layout?.categories
        ?.map((c: { title?: string }) => c.title)
        .filter(Boolean) || [];

    if (layoutCategories.length > 0) {
      return ["All", ...layoutCategories];
    }

    const derived = Array.from(
      new Set(
        courses
          .map((c) => c.categories?.trim())
          .filter((cat): cat is string => Boolean(cat))
      )
    );
    return ["All", ...derived];
  }, [categoriesResponse, courses]);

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

  // Set of enrolled course IDs from logged-in user state
  const enrolledCourseIds = useMemo(() => {
    const list: { _id?: string; courseId?: string }[] = user?.courses || [];
    return new Set(
      list.map((item) => item._id || item.courseId).filter(Boolean)
    );
  }, [user]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const filtered = courses.filter((course) => {
      if (scope === "enrolled" && !enrolledCourseIds.has(course._id)) {
        return false;
      }

      if (
        selectedCategory !== "All" &&
        normalizeSlug(course.categories || "") !==
          normalizeSlug(selectedCategory)
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          course.name,
          course.categories,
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
        case "price-asc":
          return (a.price || 0) - (b.price || 0);
        case "newest":
        default:
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
      }
    });
  }, [
    courses,
    scope,
    enrolledCourseIds,
    selectedCategory,
    searchQuery,
    sortBy,
  ]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    if (pathname && searchParams?.get("title")) {
      router.replace(pathname, { scroll: false });
    }
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setScope("all");
    setSortBy("newest");
    if (pathname && searchParams?.get("title")) {
      router.replace(pathname, { scroll: false });
    }
  };

  const hasActiveFilters =
    selectedCategory !== "All" || searchQuery.trim() !== "" || scope !== "all";

  return (
    <main className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100">
      {/* Compact Catalog Header */}
      <section className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                Academic Catalog
              </p>
              <div className="mt-1.5 flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  Courses &amp; Curriculum
                </h1>
                {!isLoading && (
                  <span className="px-2 py-0.5 text-xs font-mono border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-600 dark:text-zinc-400">
                    {filteredCourses.length}{" "}
                    {filteredCourses.length === 1 ? "Course" : "Courses"}
                  </span>
                )}
              </div>
            </div>

            {/* Compact Search & Sort Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, topic, or tag..."
                  aria-label="Search courses"
                  className="w-full pl-8 pr-8 py-2 text-xs bg-white dark:bg-[#14171C] border border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="relative">
                <SlidersHorizontal className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort courses"
                  className="w-full sm:w-44 pl-8 pr-3 py-2 text-xs bg-white dark:bg-[#14171C] border border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors cursor-pointer"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="rating">Sort: Top Rated</option>
                  <option value="popular">Sort: Most Enrolled</option>
                  <option value="price-asc">Sort: Price Low–High</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Strip + Enrollment Scope Toggle */}
          <div className="mt-6 pt-4 border-t border-zinc-300 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
              role="tablist"
              aria-label="Course categories"
            >
              {categories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategorySelect(category)}
                    className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                      active
                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100"
                        : "bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-zinc-200"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* All vs Enrolled Toggle */}
            <div className="inline-flex border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] self-start shrink-0">
              <button
                type="button"
                onClick={() => setScope("all")}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  scope === "all"
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                All Courses
              </button>
              <button
                type="button"
                onClick={() => setScope("enrolled")}
                className={`px-3 py-1.5 text-xs font-medium border-l border-zinc-300 dark:border-zinc-700 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  scope === "enrolled"
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                <span>My Enrolled</span>
                {user && (
                  <span className="font-mono text-[10px] opacity-80">
                    ({enrolledCourseIds.size})
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Courses Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] animate-pulse"
              >
                <div className="aspect-video bg-zinc-200 dark:bg-zinc-800 border-b border-zinc-300 dark:border-zinc-800" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-24 bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-4/5 bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-3 w-1/2 bg-zinc-200 dark:bg-zinc-800" />
                  <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between">
                    <div className="h-4 w-14 bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-6 w-20 bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : scope === "enrolled" && !user ? (
          <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-10 text-center max-w-lg mx-auto my-6">
            <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
              Student Access Required
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight">
              Sign in to view your enrolled courses
            </h2>
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              Access your active coursework, lecture recordings, and saved
              progress from your student account.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <Link
                href="/login"
                className="px-4 py-2 text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
              >
                Sign In
              </Link>
              <button
                type="button"
                onClick={() => setScope("all")}
                className="px-4 py-2 text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors cursor-pointer"
              >
                Browse All Courses
              </button>
            </div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-10 text-center max-w-lg mx-auto my-6">
            <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              No Results
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight">
              {scope === "enrolled"
                ? "You have not enrolled in any courses yet"
                : "No courses match your current filters"}
            </h2>
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              {scope === "enrolled"
                ? "Explore the full catalog to enroll in structured modules."
                : "Try clearing your search keywords or switching categories."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-4 py-2 text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCourses.map((course) => {
              const isEnrolled = enrolledCourseIds.has(course._id);
              const lessonCount = course.courseData?.length || 0;
              const rating =
                typeof course.ratings === "number"
                  ? course.ratings.toFixed(1)
                  : "0.0";

              return (
                <article
                  key={course._id}
                  className="group border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] hover:border-zinc-900 dark:hover:border-zinc-300 transition-colors flex flex-col"
                >
                  {/* Thumbnail Frame */}
                  <Link
                    href={
                      isEnrolled
                        ? `/course-access/${course._id}`
                        : `/course/${course._id}`
                    }
                    className="relative aspect-video w-full bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 overflow-hidden block"
                  >
                    {course.thumbnail?.url ? (
                      <img
                        src={course.thumbnail.url}
                        alt={course.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 gap-1.5">
                        <BookOpen className="w-6 h-6" />
                        <span className="text-[10px] font-mono uppercase tracking-wider">
                          Course Module
                        </span>
                      </div>
                    )}

                    {/* Top Left Level Tag */}
                    {course.level && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-[#FAF9F6]/95 dark:bg-[#0D0F12]/95 text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700">
                        {course.level}
                      </span>
                    )}

                    {/* Top Right Enrolled Badge */}
                    {isEnrolled && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-emerald-900 text-white border border-emerald-700 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Enrolled
                      </span>
                    )}
                  </Link>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="uppercase tracking-wider text-emerald-800 dark:text-emerald-400 truncate">
                          {course.categories || "General"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 shrink-0">
                          <Star className="w-3 h-3 fill-current text-amber-500" />
                          {rating}
                        </span>
                      </div>

                      <Link
                        href={
                          isEnrolled
                            ? `/course-access/${course._id}`
                            : `/course/${course._id}`
                        }
                      >
                        <h2 className="mt-2 text-base font-semibold tracking-tight leading-snug line-clamp-2 group-hover:underline underline-offset-4">
                          {course.name}
                        </h2>
                      </Link>

                      <div className="mt-3 flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          {lessonCount}{" "}
                          {lessonCount === 1 ? "Lecture" : "Lectures"}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          {course.purchased || 0} Enrolled
                        </span>
                      </div>
                    </div>

                    {/* Footer Price & Action */}
                    <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold font-mono text-zinc-900 dark:text-zinc-100">
                          {course.price === 0 ? "Free" : `$${course.price}`}
                        </span>
                        {course.estimatedPrice &&
                          course.estimatedPrice > course.price && (
                            <span className="text-xs font-mono line-through text-zinc-400 dark:text-zinc-500">
                              ${course.estimatedPrice}
                            </span>
                          )}
                      </div>

                      {isEnrolled ? (
                        <Link
                          href={`/course-access/${course._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 transition-colors"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Continue</span>
                        </Link>
                      ) : (
                        <Link
                          href={`/course/${course._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 group-hover:bg-zinc-900 group-hover:text-white group-hover:border-zinc-900 dark:group-hover:bg-zinc-100 dark:group-hover:text-zinc-900 dark:group-hover:border-zinc-100 transition-colors"
                        >
                          <span>View Syllabus</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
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

const CoursesPage = () => {
  return (
    <>
      <Header activeItem={1} />
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] flex items-center justify-center text-xs font-mono uppercase tracking-widest text-zinc-500">
            Loading Catalog...
          </div>
        }
      >
        <CoursesCatalogContent />
      </Suspense>
      <Footer />
    </>
  );
};

export default CoursesPage;