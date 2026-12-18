"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import { BsChevronDown, BsChevronUp } from "react-icons/bs";
import { FiBookOpen, FiClock } from "react-icons/fi";
import { MdOutlineOndemandVideo } from "react-icons/md";

export interface CourseContentItem {
  _id?: string;
  title?: string;
  videoSection?: string;
  videoLength?: number | string;
  [key: string]: unknown;
}

export type CourseContentListProps = {
  data?: CourseContentItem[];
  activeVideo?: number;
  setActiveVideo?: (index: number) => void;
  isDemo?: boolean;
};

interface GroupedVideo {
  item: CourseContentItem;
  globalIndex: number;
  durationMinutes: number;
}

interface CourseSection {
  name: string;
  videos: GroupedVideo[];
  totalMinutes: number;
}

const formatDuration = (rawMinutes: unknown): string => {
  const safeMinutes = Math.max(0, Math.round(Number(rawMinutes) || 0));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes} min${minutes === 1 ? "" : "s"}`;
};

const CourseContentList: FC<CourseContentListProps> = ({
  data,
  activeVideo,
  setActiveVideo,
  isDemo = false,
}) => {
  // Guard API payload and group lessons while preserving original global indices
  const { sections, totalLessons, totalMinutes } = useMemo(() => {
    const safeData = Array.isArray(data) ? data : [];
    const sectionMap = new Map<string, CourseSection>();
    let cumulativeMinutes = 0;

    safeData.forEach((item, globalIndex) => {
      const sectionName = item?.videoSection?.trim() || "Untitled Section";
      const durationMinutes = Math.max(0, Number(item?.videoLength) || 0);
      cumulativeMinutes += durationMinutes;

      const existing = sectionMap.get(sectionName);
      if (existing) {
        existing.videos.push({ item, globalIndex, durationMinutes });
        existing.totalMinutes += durationMinutes;
      } else {
        sectionMap.set(sectionName, {
          name: sectionName,
          videos: [{ item, globalIndex, durationMinutes }],
          totalMinutes: durationMinutes,
        });
      }
    });

    return {
      sections: Array.from(sectionMap.values()),
      totalLessons: safeData.length,
      totalMinutes: cumulativeMinutes,
    };
  }, [data]);

  // UI-only accordion state: expand active video's section (or first section) by default
  const [visibleSections, setVisibleSections] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    const activeSection =
      typeof activeVideo === "number"
        ? sections.find((sec) =>
            sec.videos.some((video) => video.globalIndex === activeVideo)
          )
        : undefined;

    if (activeSection) {
      initial.add(activeSection.name);
    } else if (sections.length > 0) {
      initial.add(sections[0].name);
    }

    return initial;
  });

  // Automatically expand the section containing the active lesson when it changes
  useEffect(() => {
    if (sections.length === 0) return;

    const activeSection =
      typeof activeVideo === "number"
        ? sections.find((sec) =>
            sec.videos.some((video) => video.globalIndex === activeVideo)
          )
        : undefined;

    if (activeSection) {
      setVisibleSections((prev) => {
        if (prev.has(activeSection.name)) return prev;
        const next = new Set(prev);
        next.add(activeSection.name);
        return next;
      });
    }
  }, [activeVideo, sections]);

  const allExpanded =
    sections.length > 0 && sections.every((sec) => visibleSections.has(sec.name));

  const toggleSection = (sectionName: string) => {
    setVisibleSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionName)) {
        next.delete(sectionName);
      } else {
        next.add(sectionName);
      }
      return next;
    });
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setVisibleSections(new Set());
    } else {
      setVisibleSections(new Set(sections.map((sec) => sec.name)));
    }
  };

  if (sections.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-10 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-[#37a39a] dark:bg-teal-950/60">
          <FiBookOpen size={18} aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          No lessons available yet
        </p>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          Course sections and video lectures will appear here once added.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`mt-6 flex w-full flex-col gap-3 ${
        !isDemo ? "lg:sticky lg:top-24 h-fit" : ""
      }`}
    >
      {/* Curriculum Summary Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Course Curriculum
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
            <span>
              <span className="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                {sections.length}
              </span>{" "}
              {sections.length === 1 ? "Section" : "Sections"}
            </span>
            <span
              className="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-700"
              aria-hidden="true"
            />
            <span>
              <span className="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                {totalLessons}
              </span>{" "}
              {totalLessons === 1 ? "Lesson" : "Lessons"}
            </span>
            <span
              className="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-700"
              aria-hidden="true"
            />
            <span className="inline-flex items-center gap-1 font-mono">
              <FiClock size={12} aria-hidden="true" />
              {formatDuration(totalMinutes)}
            </span>
          </div>
        </div>

        {sections.length > 1 && (
          <button
            type="button"
            onClick={handleToggleAll}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#37a39a] transition-colors hover:bg-teal-50 hover:text-[#2f8f87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] dark:hover:bg-teal-950/60"
          >
            {allExpanded ? "Collapse All" : "Expand All"}
          </button>
        )}
      </div>

      {/* Sections Accordion List */}
      {sections.map((section, sectionIndex) => {
        const isSectionVisible = visibleSections.has(section.name);
        const sectionVideoCount = section.videos.length;
        const containsActiveVideo =
          !isDemo &&
          typeof activeVideo === "number" &&
          section.videos.some((video) => video.globalIndex === activeVideo);
        const panelId = `course-section-panel-${sectionIndex}`;

        return (
          <section
            key={section.name}
            aria-label={section.name}
            className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition-colors dark:border-neutral-800 dark:bg-neutral-950"
          >
            {/* Section Accordion Trigger */}
            <button
              type="button"
              onClick={() => toggleSection(section.name)}
              aria-expanded={isSectionVisible}
              aria-controls={panelId}
              className="flex w-full cursor-pointer items-center justify-between gap-3 bg-neutral-50 px-4 py-3.5 text-left transition-colors hover:bg-neutral-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#37a39a] dark:bg-neutral-900/60 dark:hover:bg-neutral-900"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#37a39a]">
                    {String(sectionIndex + 1).padStart(2, "0")}
                  </span>
                  <h2 className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {section.name}
                  </h2>
                  {containsActiveVideo && (
                    <span className="shrink-0 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-[#37a39a] dark:bg-teal-950/60">
                      Current
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-mono">{sectionVideoCount}</span>
                  <span>{sectionVideoCount === 1 ? "Lesson" : "Lessons"}</span>
                  <span
                    className="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-700"
                    aria-hidden="true"
                  />
                  <span className="font-mono">
                    {formatDuration(section.totalMinutes)}
                  </span>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 transition-colors dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
              >
                {isSectionVisible ? (
                  <BsChevronUp size={15} />
                ) : (
                  <BsChevronDown size={15} />
                )}
              </span>
            </button>

            {/* Section Lessons */}
            {isSectionVisible && (
              <ul
                id={panelId}
                className="divide-y divide-neutral-100 border-t border-neutral-200 bg-white dark:divide-neutral-800/80 dark:border-neutral-800 dark:bg-neutral-950"
              >
                {section.videos.map(({ item, globalIndex, durationMinutes }) => {
                  const isCurrentActive =
                    !isDemo && globalIndex === activeVideo;
                  const lessonTitle = item?.title?.trim() || "Untitled Lesson";
                  const lessonKey = item?._id || `${section.name}-${globalIndex}`;

                  const rowClasses = `group relative flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                    isCurrentActive
                      ? "bg-teal-50/70 text-[#37a39a] dark:bg-teal-950/40"
                      : isDemo
                      ? "text-neutral-700 dark:text-neutral-300"
                      : "cursor-pointer text-neutral-700 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#37a39a] dark:text-neutral-300 dark:hover:bg-neutral-900/60"
                  }`;

                  const rowContent = (
                    <>
                      {isCurrentActive && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 top-0 w-1 rounded-r bg-[#37a39a]"
                        />
                      )}

                      <span className="mt-0.5 shrink-0">
                        <MdOutlineOndemandVideo
                          size={18}
                          aria-hidden="true"
                          className={
                            isCurrentActive
                              ? "text-[#37a39a]"
                              : "text-neutral-400 transition-colors group-hover:text-[#37a39a] dark:text-neutral-500"
                          }
                        />
                      </span>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            className={`break-words text-sm leading-snug line-clamp-2 ${
                              isCurrentActive
                                ? "font-semibold text-[#37a39a]"
                                : "font-medium text-neutral-900 dark:text-neutral-100"
                            }`}
                          >
                            <span className="mr-1.5 font-mono text-xs text-neutral-400 dark:text-neutral-500">
                              {globalIndex + 1}.
                            </span>
                            {lessonTitle}
                          </h3>

                          {isCurrentActive && (
                            <span className="mt-0.5 shrink-0 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-[#37a39a] dark:bg-teal-950/80">
                              Playing
                            </span>
                          )}
                        </div>

                        <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                          {formatDuration(durationMinutes)}
                        </p>
                      </div>
                    </>
                  );

                  return (
                    <li key={lessonKey}>
                      {isDemo ? (
                        <div className={rowClasses}>{rowContent}</div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveVideo?.(globalIndex)}
                          aria-current={isCurrentActive ? "true" : undefined}
                          className={rowClasses}
                        >
                          {rowContent}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
};

export default CourseContentList;