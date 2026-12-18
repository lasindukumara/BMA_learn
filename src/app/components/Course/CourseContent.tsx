"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Clock,
  List,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  X,
} from "lucide-react";
import { useGetCourseContentQuery } from "@/redux/features/courses/coursesApi";
import Heading from "@/app/utils/Heading";
import Header from "../Header";
import CourseContentMedia from "./CourseContentMedia";
import CourseContentList from "./CourseContentList";

interface LessonItem {
  _id?: string;
  title?: string;
  description?: string;
  videoUrl?: string;
  videoSection?: string;
  videoLength?: number;
  tags?: string[] | string;
  links?: { title?: string; url: string }[];
  questions?: any[];
}

type Props = {
  id: string;
  user: any;
};

const padIndex = (index: number): string => String(index + 1).padStart(2, "0");

const formatDuration = (rawMinutes: number): string => {
  const safeMinutes = Math.max(0, Math.round(rawMinutes || 0));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;

  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes} ${minutes === 1 ? "min" : "mins"}`;
};

const CourseContent = ({ id, user }: Props) => {
  const router = useRouter();
  const {
    data: contentData,
    isLoading,
    isError,
    refetch,
  } = useGetCourseContentQuery(id, { refetchOnMountOrArgChange: true });

  const data: LessonItem[] = useMemo(
    () => (Array.isArray(contentData?.content) ? contentData.content : []),
    [contentData]
  );

  const [activeVideo, setActiveVideo] = useState(0);
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSyllabusOpen, setMobileSyllabusOpen] = useState(false);

  const totalLessons = data.length;
  const safeActiveVideo =
    totalLessons > 0 ? Math.min(Math.max(activeVideo, 0), totalLessons - 1) : 0;
  const activeLesson = data[safeActiveVideo];

  const { sectionCount, totalMinutes } = useMemo(() => {
    const sections = new Set<string>();
    let minutes = 0;

    data.forEach((item) => {
      sections.add(item.videoSection?.trim() || "Course Content");
      minutes += Math.max(0, Number(item.videoLength) || 0);
    });

    return {
      sectionCount: sections.size,
      totalMinutes: minutes,
    };
  }, [data]);

  const positionPercent =
    totalLessons > 0
      ? Math.round(((safeActiveVideo + 1) / totalLessons) * 100)
      : 0;

  const handleSelectVideo = useCallback(
    (index: number) => {
      const clamped =
        totalLessons > 0 ? Math.min(Math.max(index, 0), totalLessons - 1) : 0;
      setActiveVideo(clamped);
      setMobileSyllabusOpen(false);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [totalLessons]
  );

  // Close mobile syllabus drawer on Escape and lock background scroll
  useEffect(() => {
    if (!mobileSyllabusOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileSyllabusOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileSyllabusOpen]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100 flex flex-col">
      <Header
        activeItem={1}
        open={open}
        setOpen={setOpen}
        route={route}
        setRoute={setRoute}
      />

      <Heading
        title={activeLesson?.title || "Course Player"}
        description={
          activeLesson?.description || "Structured course lessons and materials."
        }
        keywords={activeLesson?.tags?.toString() || ""}
      />

      {/* Compact Workspace Sub-Header */}
      <section className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 relative">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Left: Back Action & Current Section */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <span
              aria-hidden="true"
              className="h-5 w-px bg-zinc-300 dark:bg-zinc-700 shrink-0"
            />

            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400 truncate">
                {isLoading
                  ? "Loading Curriculum"
                  : activeLesson?.videoSection?.trim() || "Course Player"}
              </p>
              <p className="text-xs sm:text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                {isLoading
                  ? "Fetching lesson details..."
                  : activeLesson?.title || "Curriculum Overview"}
              </p>
            </div>
          </div>

          {/* Right: Meta + Syllabus Controls */}
          {!isLoading && !isError && totalLessons > 0 && (
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-zinc-600 dark:text-zinc-400 pr-1">
                <span>
                  {sectionCount} {sectionCount === 1 ? "Section" : "Sections"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDuration(totalMinutes)}
                </span>
                <span className="px-2 py-0.5 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-800 dark:text-zinc-200">
                  {padIndex(safeActiveVideo)} /{" "}
                  {String(totalLessons).padStart(2, "0")}
                </span>
              </div>

              {/* Mobile Syllabus Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileSyllabusOpen(true)}
                aria-expanded={mobileSyllabusOpen}
                aria-label="Open course syllabus"
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-900 dark:border-zinc-200 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 transition-colors cursor-pointer"
              >
                <List className="w-3.5 h-3.5" />
                <span>Syllabus</span>
                <span className="font-mono text-[10px] opacity-80">
                  ({totalLessons})
                </span>
              </button>

              {/* Desktop Sidebar Collapse Toggle */}
              <button
                type="button"
                onClick={() => setSidebarOpen((prev) => !prev)}
                aria-expanded={sidebarOpen}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
              >
                {sidebarOpen ? (
                  <>
                    <PanelRightClose className="w-3.5 h-3.5" />
                    <span>Hide Syllabus</span>
                  </>
                ) : (
                  <>
                    <PanelRightOpen className="w-3.5 h-3.5" />
                    <span>Show Syllabus</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Hairline Sequence Position Indicator */}
        {!isLoading && !isError && totalLessons > 0 && (
          <div
            aria-label={`Lesson ${safeActiveVideo + 1} of ${totalLessons}`}
            className="w-full h-[2px] bg-zinc-200 dark:bg-zinc-800"
          >
            <div
              className="h-full bg-emerald-800 dark:bg-emerald-400 transition-all duration-300"
              style={{ width: `${positionPercent}%` }}
            />
          </div>
        )}
      </section>

      {/* Main Workspace Area */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto">
        {isLoading ? (
          <div className="flex flex-col lg:flex-row items-start animate-pulse">
            <div className="flex-1 min-w-0 w-full px-4 sm:px-6 py-6 space-y-4">
              <div className="aspect-video w-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800" />
              <div className="h-11 w-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800" />
              <div className="space-y-2 pt-2">
                <div className="h-3 w-28 bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-6 w-2/3 bg-zinc-200 dark:bg-zinc-800" />
              </div>
              <div className="h-10 w-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800" />
              <div className="h-32 w-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800" />
            </div>

            <div className="hidden lg:block w-[380px] xl:w-[420px] shrink-0 py-6 pr-6 space-y-3">
              <div className="h-16 w-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800" />
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-20 w-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800"
                />
              ))}
            </div>
          </div>
        ) : isError ? (
          <div className="px-4 sm:px-6 py-12">
            <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-10 text-center max-w-lg mx-auto">
              <AlertCircle className="w-6 h-6 mx-auto text-zinc-500 dark:text-zinc-400" />
              <p className="mt-2.5 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                Unable to Load Course
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight">
                Failed to retrieve course content
              </h2>
              <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                Check your connection or confirm you still have active access to
                this course.
              </p>
              <div className="mt-5 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-4 py-2 text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors cursor-pointer"
                >
                  Go Back
                </button>
              </div>
            </div>
          </div>
        ) : totalLessons === 0 ? (
          <div className="px-4 sm:px-6 py-12">
            <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-10 text-center max-w-lg mx-auto">
              <BookOpen className="w-6 h-6 mx-auto text-zinc-400 dark:text-zinc-600" />
              <p className="mt-2.5 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                No Content Published
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight">
                Lessons are not available yet
              </h2>
              <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                Course videos and study resources will appear here once added by
                your instructor.
              </p>
              <button
                type="button"
                onClick={() => router.back()}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Go Back</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row items-start w-full">
            {/* Video & Lesson Details Column */}
            <div
              className={`flex-1 min-w-0 w-full ${
                !sidebarOpen ? "max-w-5xl mx-auto" : ""
              }`}
            >
              <CourseContentMedia
                data={data}
                id={id}
                activeVideo={safeActiveVideo}
                setActiveVideo={handleSelectVideo}
                user={user}
                refetch={refetch}
              />
            </div>

            {/* Desktop Syllabus Sidebar */}
            {sidebarOpen && (
              <div className="hidden lg:block w-[380px] xl:w-[420px] shrink-0 py-6 pr-6">
                <CourseContentList
                  data={data}
                  activeVideo={safeActiveVideo}
                  setActiveVideo={handleSelectVideo}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Syllabus Slide-Over Drawer */}
      {mobileSyllabusOpen && !isLoading && !isError && totalLessons > 0 && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Course syllabus"
        >
          <button
            type="button"
            aria-label="Close syllabus overlay"
            onClick={() => setMobileSyllabusOpen(false)}
            className="fixed inset-0 bg-black/50 cursor-pointer"
          />

          <div className="relative z-10 w-full max-w-sm h-full bg-[#FAF9F6] dark:bg-[#0D0F12] border-l border-zinc-300 dark:border-zinc-800 flex flex-col">
            <div className="bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 px-4 py-3 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                  Navigation
                </p>
                <p className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  Course Syllabus
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileSyllabusOpen(false)}
                aria-label="Close course syllabus"
                className="w-8 h-8 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <CourseContentList
                data={data}
                activeVideo={safeActiveVideo}
                setActiveVideo={handleSelectVideo}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseContent;
