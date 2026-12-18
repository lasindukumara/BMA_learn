"use client";

import React, { FC, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  AiOutlineDelete,
  AiOutlinePlus,
  AiOutlineArrowLeft,
  AiOutlineArrowRight,
  AiOutlinePlayCircle,
  AiOutlineClockCircle,
  AiOutlineFolderAdd,
} from "react-icons/ai";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { BsLink45Deg, BsPencil } from "react-icons/bs";

import { CourseContentItem, CourseLink } from "./CreateCourse";

type Props = {
  active: number;
  setActive: (active: number) => void;
  courseContentData: CourseContentItem[];
  setCourseContentData: (courseContentData: CourseContentItem[]) => void;
  handleSubmit: () => void;
};

type SectionGroup = {
  sectionTitle: string;
  startIndex: number;
  endIndex: number;
  items: { item: CourseContentItem; globalIndex: number }[];
};

const isItemIncomplete = (item?: CourseContentItem) => {
  if (!item) return true;
  const firstLink = item.links?.[0];
  return (
    !item.title?.trim() ||
    !item.description?.trim() ||
    !item.videoUrl?.trim() ||
    !firstLink?.title?.trim() ||
    !firstLink?.url?.trim()
  );
};

const CourseContent: FC<Props> = ({
  courseContentData,
  setCourseContentData,
  active,
  setActive,
  handleSubmit: handleCourseSubmit,
}) => {
  const [collapsedMap, setCollapsedMap] = useState<Record<number, boolean>>({});
  const [showValidation, setShowValidation] = useState(false);

  // Group contiguous lessons into sections while preserving the flat API array
  const sections: SectionGroup[] = useMemo(() => {
    const groups: SectionGroup[] = [];
    (courseContentData || []).forEach((item, index) => {
      const lastGroup = groups[groups.length - 1];
      if (!lastGroup || lastGroup.sectionTitle !== item.videoSection) {
        groups.push({
          sectionTitle: item.videoSection ?? "",
          startIndex: index,
          endIndex: index,
          items: [{ item, globalIndex: index }],
        });
      } else {
        lastGroup.endIndex = index;
        lastGroup.items.push({ item, globalIndex: index });
      }
    });
    return groups;
  }, [courseContentData]);

  // Total duration across lessons (when numeric minutes are entered)
  const totalMinutes = useMemo(() => {
    return (courseContentData || []).reduce((sum, item) => {
      const mins = Number(item.videoLength);
      return sum + (Number.isFinite(mins) && mins > 0 ? mins : 0);
    }, 0);
  }, [courseContentData]);

  const allCollapsed =
    courseContentData.length > 0 &&
    courseContentData.every((_, idx) => Boolean(collapsedMap[idx]));

  const toggleAllCollapsed = () => {
    const nextState: Record<number, boolean> = {};
    courseContentData.forEach((_, idx) => {
      nextState[idx] = !allCollapsed;
    });
    setCollapsedMap(nextState);
  };

  const handleCollapseToggle = (index: number) => {
    setCollapsedMap((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // Rename an entire section cleanly without splitting its lessons apart
  const handleSectionTitleChange = (
    startIndex: number,
    endIndex: number,
    newTitle: string,
  ) => {
    setCourseContentData(
      courseContentData.map((item, idx) =>
        idx >= startIndex && idx <= endIndex
          ? { ...item, videoSection: newTitle }
          : item,
      ),
    );
  };

  // Update a single field on a lesson immutably
  const handleItemFieldChange = (
    index: number,
    field: keyof CourseContentItem,
    value: string,
  ) => {
    setCourseContentData(
      courseContentData.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  // Link CRUD handlers
  const handleLinkChange = (
    index: number,
    linkIndex: number,
    field: keyof CourseLink,
    value: string,
  ) => {
    setCourseContentData(
      courseContentData.map((item, idx) => {
        if (idx !== index) return item;
        const updatedLinks = (item.links || []).map((link, lIdx) =>
          lIdx === linkIndex ? { ...link, [field]: value } : link,
        );
        return { ...item, links: updatedLinks };
      }),
    );
  };

  const handleAddLink = (index: number) => {
    setCourseContentData(
      courseContentData.map((item, idx) =>
        idx === index
          ? { ...item, links: [...(item.links || []), { title: "", url: "" }] }
          : item,
      ),
    );
  };

  const handleRemoveLink = (index: number, linkIndex: number) => {
    setCourseContentData(
      courseContentData.map((item, idx) => {
        if (idx !== index || (item.links?.length || 0) <= 1) return item;
        return {
          ...item,
          links: item.links.filter((_, lIdx) => lIdx !== linkIndex),
        };
      }),
    );
  };

  // Delete a lesson and re-index collapse states
  const handleDeleteContent = (index: number) => {
    if (courseContentData.length <= 1) return;
    setCourseContentData(courseContentData.filter((_, idx) => idx !== index));

    setCollapsedMap((prev) => {
      const next: Record<number, boolean> = {};
      Object.entries(prev).forEach(([key, val]) => {
        const numKey = Number(key);
        if (numKey < index) next[numKey] = val;
        else if (numKey > index) next[numKey - 1] = val;
      });
      return next;
    });
  };

  // Insert a new lesson at the end of a specific section
  const handleAddContentToSection = (
    lastItem: CourseContentItem,
    insertAfterIndex: number,
  ) => {
    if (isItemIncomplete(lastItem)) {
      setShowValidation(true);
      setCollapsedMap((prev) => ({ ...prev, [insertAfterIndex]: false }));
      toast.error(
        "Please fill all required fields in the current lesson first!",
      );
      return;
    }

    const newContent: CourseContentItem = {
      videoUrl: "",
      title: "",
      description: "",
      suggestion: "",
      videoSection: lastItem.videoSection,
      videoLength: "",
      links: [{ title: "", url: "" }],
    };

    const insertAt = insertAfterIndex + 1;
    const updatedData = [
      ...courseContentData.slice(0, insertAt),
      newContent,
      ...courseContentData.slice(insertAt),
    ];
    setCourseContentData(updatedData);
    setShowValidation(false);

    // Shift collapse keys after insertion and keep the new lesson expanded
    setCollapsedMap((prev) => {
      const next: Record<number, boolean> = {};
      Object.entries(prev).forEach(([key, val]) => {
        const numKey = Number(key);
        next[numKey >= insertAt ? numKey + 1 : numKey] = val;
      });
      next[insertAt] = false;
      return next;
    });
  };

  // Add a brand-new section with a unique default name
  const handleAddNewSection = () => {
    const lastIndex = courseContentData.length - 1;
    const lastItem = courseContentData[lastIndex];

    if (lastItem && isItemIncomplete(lastItem)) {
      setShowValidation(true);
      setCollapsedMap((prev) => ({ ...prev, [lastIndex]: false }));
      toast.error(
        "Please fill all required fields before adding a new section!",
      );
      return;
    }

    const existingNames = new Set(
      courseContentData.map((c) => c.videoSection?.trim().toLowerCase()),
    );
    let nextNumber = sections.length + 1;
    while (existingNames.has(`untitled section ${nextNumber}`)) {
      nextNumber += 1;
    }

    const newSection: CourseContentItem = {
      title: "",
      description: "",
      videoUrl: "",

      videoSection: `Untitled Section ${nextNumber}`,
      videoLength: "",
      suggestion: "",
      links: [{ title: "", url: "" }],
    };

    setCourseContentData([...courseContentData, newSection]);
    setCollapsedMap((prev) => ({ ...prev, [courseContentData.length]: false }));
    setShowValidation(false);
  };

  // Step navigation
  const handlePrev = () => {
    setActive(active - 1);
  };

  const handleNext = () => {
    const firstInvalidIndex = courseContentData.findIndex((item) =>
      isItemIncomplete(item),
    );

    if (firstInvalidIndex !== -1) {
      setShowValidation(true);
      setCollapsedMap((prev) => ({ ...prev, [firstInvalidIndex]: false }));
      toast.error(
        `Lesson ${firstInvalidIndex + 1} has incomplete required fields!`,
      );
      return;
    }

    setShowValidation(false);
    setActive(active + 1);
    handleCourseSubmit();
  };

  const inputBase = (isInvalid = false) =>
    `w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 transition-colors ${
      isInvalid
        ? "border-red-400 dark:border-red-600 focus:ring-red-500"
        : "border-neutral-300 dark:border-neutral-700 focus:ring-[#37a39a] focus:border-transparent"
    }`;

  const labelBase =
    "block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5";

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Course Curriculum
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            {sections.length} {sections.length === 1 ? "section" : "sections"} •{" "}
            {courseContentData.length}{" "}
            {courseContentData.length === 1 ? "lesson" : "lessons"}
            {totalMinutes > 0 && ` • ${totalMinutes} min total`}
          </p>
        </div>

        {courseContentData.length > 0 && (
          <button
            type="button"
            onClick={toggleAllCollapsed}
            className="self-start sm:self-auto px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {allCollapsed ? "Expand All Lessons" : "Collapse All Lessons"}
          </button>
        )}
      </div>

      {/* Sections List */}
      <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
        {sections.map((section, sectionIdx) => {
          const lastEntry = section.items[section.items.length - 1];

          return (
            <div
              key={`section-${section.startIndex}`}
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden"
            >
              {/* Section Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 bg-neutral-50 dark:bg-neutral-900/80 border-b border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-50 text-[#37a39a] dark:bg-teal-950/60 shrink-0">
                    Section {String(sectionIdx + 1).padStart(2, "0")}
                  </span>

                  <div className="relative flex items-center flex-1 max-w-md group">
                    <input
                      type="text"
                      value={section.sectionTitle}
                      onChange={(e) =>
                        handleSectionTitleChange(
                          section.startIndex,
                          section.endIndex,
                          e.target.value,
                        )
                      }
                      placeholder="Untitled Section"
                      className="w-full pr-7 py-1 px-2 text-base font-semibold bg-transparent rounded-md border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 focus:border-[#37a39a] focus:bg-white dark:focus:bg-neutral-950 text-neutral-900 dark:text-neutral-100 outline-none transition-colors"
                    />
                    <BsPencil
                      size={13}
                      className="absolute right-2 text-neutral-400 group-hover:text-[#37a39a] pointer-events-none transition-colors"
                    />
                  </div>
                </div>

                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 shrink-0">
                  {section.items.length}{" "}
                  {section.items.length === 1 ? "lesson" : "lessons"}
                </span>
              </div>

              {/* Lessons inside this Section */}
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {section.items.map(({ item, globalIndex }) => {
                  const isCollapsed = Boolean(collapsedMap[globalIndex]);
                  const hasMissing = showValidation && isItemIncomplete(item);
                  const links = item.links?.length
                    ? item.links
                    : [{ title: "", url: "" }];

                  return (
                    <div
                      key={globalIndex}
                      className="bg-white dark:bg-neutral-950"
                    >
                      {/* Lesson Accordion Row */}
                      <div
                        onClick={() => handleCollapseToggle(globalIndex)}
                        className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 cursor-pointer transition-colors select-none"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="h-7 w-7 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 flex items-center justify-center text-xs font-mono font-semibold shrink-0">
                            {globalIndex + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                              {item.title?.trim() || "Untitled Lesson"}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {item.videoLength ? (
                                <span className="inline-flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
                                  <AiOutlineClockCircle size={12} />
                                  {item.videoLength} min
                                </span>
                              ) : null}
                              {hasMissing && (
                                <span className="text-[11px] font-medium text-red-500">
                                  • Incomplete fields
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={courseContentData.length <= 1}
                            onClick={() => handleDeleteContent(globalIndex)}
                            title={
                              courseContentData.length <= 1
                                ? "At least one lesson is required"
                                : "Delete lesson"
                            }
                            aria-label={`Delete lesson ${globalIndex + 1}`}
                            className="p-2 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                          >
                            <AiOutlineDelete size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCollapseToggle(globalIndex)}
                            aria-label={
                              isCollapsed ? "Expand lesson" : "Collapse lesson"
                            }
                            className="p-1.5 rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          >
                            <MdOutlineKeyboardArrowDown
                              size={22}
                              className={`transition-transform duration-200 ${
                                isCollapsed ? "rotate-0" : "rotate-180"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Lesson Expanded Form Body */}
                      {!isCollapsed && (
                        <div className="px-5 pb-5 pt-2 space-y-4 border-t border-neutral-100 dark:border-neutral-900">
                          {/* Video Title & Length */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-2">
                              <label className={labelBase}>
                                Video Title{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. Project Architecture & Setup"
                                className={inputBase(
                                  showValidation && !item.title?.trim(),
                                )}
                                value={item.title ?? ""}
                                onChange={(e) =>
                                  handleItemFieldChange(
                                    globalIndex,
                                    "title",
                                    e.target.value,
                                  )
                                }
                              />
                            </div>

                            <div>
                              <label className={labelBase}>
                                Video Length (minutes)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                placeholder="e.g. 15"
                                className={inputBase(false)}
                                value={item.videoLength ?? ""}
                                onChange={(e) =>
                                  handleItemFieldChange(
                                    globalIndex,
                                    "videoLength",
                                    e.target.value,
                                  )
                                }
                              />
                            </div>
                          </div>

                          {/* Video URL */}
                          <div>
                            <label className={labelBase}>
                              Video URL / ID{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <AiOutlinePlayCircle
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                              />
                              <input
                                type="text"
                                placeholder="Paste video URL or playback ID..."
                                className={`${inputBase(
                                  showValidation && !item.videoUrl?.trim(),
                                )} pl-9`}
                                value={item.videoUrl ?? ""}
                                onChange={(e) =>
                                  handleItemFieldChange(
                                    globalIndex,
                                    "videoUrl",
                                    e.target.value,
                                  )
                                }
                              />
                            </div>
                          </div>

                          {/* Video Description */}
                          <div>
                            <label className={labelBase}>
                              Video Description{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <textarea
                              rows={4}
                              placeholder="Summarize key concepts, steps, or notes covered in this lesson..."
                              className={`${inputBase(
                                showValidation && !item.description?.trim(),
                              )} resize-y`}
                              value={item.description ?? ""}
                              onChange={(e) =>
                                handleItemFieldChange(
                                  globalIndex,
                                  "description",
                                  e.target.value,
                                )
                              }
                            />
                          </div>

                          {/* Resource Links Sub-Panel */}
                          <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
                                <BsLink45Deg size={16} />
                                Resource Links
                              </span>
                              <span className="text-xs text-neutral-400">
                                {links.length}{" "}
                                {links.length === 1 ? "link" : "links"}
                              </span>
                            </div>

                            <div className="space-y-3">
                              {links.map((link, linkIndex) => {
                                const titleInvalid =
                                  showValidation &&
                                  linkIndex === 0 &&
                                  !link.title?.trim();
                                const urlInvalid =
                                  showValidation &&
                                  linkIndex === 0 &&
                                  !link.url?.trim();

                                return (
                                  <div
                                    key={linkIndex}
                                    className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2.5"
                                  >
                                    <input
                                      type="text"
                                      placeholder={`Link ${linkIndex + 1} title (e.g. Source Code)`}
                                      className={inputBase(titleInvalid)}
                                      value={link.title ?? ""}
                                      onChange={(e) =>
                                        handleLinkChange(
                                          globalIndex,
                                          linkIndex,
                                          "title",
                                          e.target.value,
                                        )
                                      }
                                    />

                                    <input
                                      type="url"
                                      placeholder="https://github.com/..."
                                      className={inputBase(urlInvalid)}
                                      value={link.url ?? ""}
                                      onChange={(e) =>
                                        handleLinkChange(
                                          globalIndex,
                                          linkIndex,
                                          "url",
                                          e.target.value,
                                        )
                                      }
                                    />

                                    <button
                                      type="button"
                                      disabled={
                                        links.length <= 1 || linkIndex === 0
                                      }
                                      onClick={() =>
                                        handleRemoveLink(globalIndex, linkIndex)
                                      }
                                      title={
                                        linkIndex === 0
                                          ? "Primary link cannot be removed"
                                          : "Remove link"
                                      }
                                      aria-label={`Remove link ${linkIndex + 1}`}
                                      className="self-end sm:self-center p-2.5 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
                                    >
                                      <AiOutlineDelete size={17} />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleAddLink(globalIndex)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#37a39a] hover:underline pt-1 cursor-pointer"
                            >
                              <AiOutlinePlus size={14} />
                              Add Another Link
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Section Footer: Add Lesson to this Section */}
              <div className="px-5 py-3 bg-neutral-50/60 dark:bg-neutral-900/40 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() =>
                    handleAddContentToSection(
                      lastEntry.item,
                      lastEntry.globalIndex,
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-[#37a39a] hover:text-[#37a39a] transition-colors cursor-pointer"
                >
                  <AiOutlinePlus size={14} />
                  Add Lesson to Section
                </button>
              </div>
            </div>
          );
        })}

        {/* Add New Section Button */}
        <button
          type="button"
          onClick={handleAddNewSection}
          className="w-full py-4 rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-[#37a39a] bg-white/60 dark:bg-neutral-950/60 text-neutral-700 dark:text-neutral-300 hover:text-[#37a39a] flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer"
        >
          <AiOutlineFolderAdd size={20} />
          Add New Section
        </button>

        {/* Navigation Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4">
          <button
            type="button"
            onClick={handlePrev}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <AiOutlineArrowLeft size={16} />
            Previous
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white transition-colors shadow-sm cursor-pointer"
          >
            Next Step
            <AiOutlineArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseContent;
