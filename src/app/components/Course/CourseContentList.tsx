"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  PlayCircle,
  Clock,
  BookOpen,
} from "lucide-react";

interface VideoItem {
  _id?: string;
  title?: string;
  videoSection?: string;
  videoLength?: number;
}

type Props = {
  data: VideoItem[];
  activeVideo?: number;
  setActiveVideo?: (index: number) => void;
  isDemo?: boolean;
};

interface GroupedSection {
  section: string;
  totalMinutes: number;
  items: {
    item: VideoItem;
    globalIndex: number;
  }[];
}

const formatDuration = (rawMinutes?: number): string => {
  const safeMinutes = Math.max(0, Math.round(Number(rawMinutes) || 0));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;

  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes} ${minutes === 1 ? "min" : "mins"}`;
};

const padIndex = (index: number): string => String(index + 1).padStart(2, "0");

const CourseContentList: FC<Props> = ({
  data = [],
  activeVideo,
  setActiveVideo,
  isDemo = false,
}) => {
  const [visibleSections, setVisibleSections] = useState<Set<string>>(
    () => new Set<string>()
  );

  // Group lessons by section while preserving their original index in `data`
  const sections: GroupedSection[] = useMemo(() => {
    const map = new Map<string, GroupedSection>();

    data.forEach((item, globalIndex) => {
      const sectionName = item.videoSection?.trim() || "Course Content";
      const existing = map.get(sectionName);
      const length = Math.max(0, Number(item.videoLength) || 0);

      if (existing) {
        existing.items.push({ item, globalIndex });
        existing.totalMinutes += length;
      } else {
        map.set(sectionName, {
          section: sectionName,
          totalMinutes: length,
          items: [{ item, globalIndex }],
        });
      }
    });

    return Array.from(map.values());
  }, [data]);

  const totalCourseMinutes = useMemo(
    () => sections.reduce((sum, s) => sum + s.totalMinutes, 0),
    [sections]
  );

  // Auto-expand the section containing the active lesson (player mode only)
  useEffect(() => {
    if (isDemo || activeVideo === undefined || activeVideo < 0) return;
    const activeItem = data[activeVideo];
    if (!activeItem) return;

    const activeSection = activeItem.videoSection?.trim() || "Course Content";
    setVisibleSections((prev) => {
      if (prev.has(activeSection)) return prev;
      const next = new Set(prev);
      next.add(activeSection);
      return next;
    });
  }, [activeVideo, data, isDemo]);

  const toggleSection = (section: string) => {
    setVisibleSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const allExpanded =
    sections.length > 0 &&
    sections.every((s) => visibleSections.has(s.section));

  const toggleAllSections = () => {
    if (allExpanded) {
      setVisibleSections(new Set());
    } else {
      setVisibleSections(new Set(sections.map((s) => s.section)));
    }
  };

  if (data.length === 0) {
    return (
      <div
        className={`w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-6 text-center ${
          !isDemo ? "lg:sticky lg:top-24 h-fit" : ""
        }`}
      >
        <BookOpen className="w-5 h-5 mx-auto text-zinc-400 dark:text-zinc-600" />
        <p className="mt-2 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          No Modules Available
        </p>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
          Curriculum lessons have not been published yet.
        </p>
      </div>
    );
  }

  return (
    <aside
      className={`w-full flex flex-col gap-3 ${
        !isDemo ? "lg:sticky lg:top-24 h-fit" : ""
      }`}
    >
      {/* Compact Curriculum Summary Bar */}
      <div className="border border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
            Syllabus
          </p>
          <div className="mt-0.5 flex items-center gap-2 flex-wrap">
            <h2 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Course Content
            </h2>
            <span className="px-1.5 py-0.5 text-[10px] font-mono border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-600 dark:text-zinc-400">
              {sections.length}{" "}
              {sections.length === 1 ? "Section" : "Sections"} &middot;{" "}
              {data.length} {data.length === 1 ? "Lesson" : "Lessons"} &middot;{" "}
              {formatDuration(totalCourseMinutes)}
            </span>
          </div>
        </div>

        {sections.length > 1 && (
          <button
            type="button"
            onClick={toggleAllSections}
            className="text-[11px] font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {allExpanded ? "Collapse All" : "Expand All"}
          </button>
        )}
      </div>

      {/* Section Accordions */}
      <div className="flex flex-col gap-2.5">
        {sections.map(({ section, items, totalMinutes }, sectionIdx) => {
          const isSectionVisible = visibleSections.has(section);
          const hasActiveLesson =
            !isDemo &&
            activeVideo !== undefined &&
            items.some((entry) => entry.globalIndex === activeVideo);

          return (
            <div
              key={section}
              className={`border bg-white dark:bg-[#14171C] transition-colors ${
                hasActiveLesson
                  ? "border-zinc-900 dark:border-zinc-400"
                  : "border-zinc-300 dark:border-zinc-800 hover:border-zinc-500 dark:hover:border-zinc-600"
              }`}
            >
              {/* Section Header Trigger */}
              <button
                type="button"
                aria-expanded={isSectionVisible}
                onClick={() => toggleSection(section)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left select-none cursor-pointer bg-[#F4F3EF] dark:bg-[#111318] hover:bg-[#ECEAE3] dark:hover:bg-[#171A21] transition-colors ${
                  isSectionVisible
                    ? "border-b border-zinc-300 dark:border-zinc-800"
                    : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                      Section {padIndex(sectionIdx)}
                    </span>
                    {hasActiveLesson && (
                      <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider bg-emerald-900 text-white border border-emerald-700">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {section}
                  </h3>
                  <div className="mt-1 flex items-center gap-3 text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
                    <span>
                      {items.length} {items.length === 1 ? "Lesson" : "Lessons"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDuration(totalMinutes)}
                    </span>
                  </div>
                </div>

                <span className="w-7 h-7 shrink-0 flex items-center justify-center border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300">
                  {isSectionVisible ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              {/* Section Lessons List */}
              {isSectionVisible && (
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#14171C]">
                  {items.map(({ item, globalIndex }, lessonIdx) => {
                    const isCurrentActive =
                      !isDemo && globalIndex === activeVideo;
                    const rowClasses = `w-full flex items-start gap-3 px-4 py-3 text-left relative transition-colors group ${
                      isDemo ? "cursor-default" : "cursor-pointer"
                    } ${
                      isCurrentActive
                        ? "bg-emerald-50/75 dark:bg-emerald-950/30"
                        : isDemo
                          ? "bg-white dark:bg-[#14171C]"
                          : "hover:bg-[#FAF9F6] dark:hover:bg-[#1A1E24]"
                    }`;

                    const rowContent = (
                      <>
                        {isCurrentActive && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-800 dark:bg-emerald-400"
                          />
                        )}

                        <PlayCircle
                          className={`w-4 h-4 mt-0.5 shrink-0 transition-colors ${
                            isCurrentActive
                              ? "text-emerald-800 dark:text-emerald-400"
                              : "text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-200"
                          }`}
                        />

                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm leading-snug break-words line-clamp-2 ${
                              isCurrentActive
                                ? "font-semibold text-emerald-950 dark:text-emerald-100"
                                : "font-normal text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-white"
                            }`}
                          >
                            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 mr-2">
                              {padIndex(lessonIdx)}
                            </span>
                            {item.title || "Untitled lesson"}
                          </p>

                          <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span
                              className={
                                isCurrentActive
                                  ? "text-emerald-800 dark:text-emerald-400"
                                  : "text-zinc-500 dark:text-zinc-400"
                              }
                            >
                              {formatDuration(item.videoLength)}
                            </span>
                            {isCurrentActive && (
                              <span className="text-[10px] uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                                Playing
                              </span>
                            )}
                          </div>
                        </div>
                      </>
                    );

                    const itemKey = item._id || `${section}-${globalIndex}`;

                    if (isDemo) {
                      return (
                        <div key={itemKey} className={rowClasses}>
                          {rowContent}
                        </div>
                      );
                    }

                    return (
                      <button
                        key={itemKey}
                        type="button"
                        aria-current={isCurrentActive ? "true" : undefined}
                        onClick={() => setActiveVideo?.(globalIndex)}
                        className={rowClasses}
                      >
                        {rowContent}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};

export default CourseContentList;
