"use client";

import { FC, memo, useMemo, useState } from "react";
import Link from "next/link";
import { AiOutlineUnorderedList } from "react-icons/ai";
import { FiBookOpen, FiUsers } from "react-icons/fi";
import Ratings from "../../../app/utils/Ratings";
import {
  CoursePrice,
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";

export interface Course {
  _id: string;
  name?: string;
  thumbnail?: {
    url?: string;
  };
  ratings?: number;
  purchased?: number;
  price?: number | CoursePrice;
  monthlyPlan?: boolean;
  estimatedPrice?: number;
  courseData?: unknown[];
}

export type CourseCardProps = {
  item: Course;
  isProfile?: boolean;
};

const CourseCard: FC<CourseCardProps> = memo(({ item, isProfile = false }) => {
  // Track the specific URL that failed so the image recovers automatically if the prop updates
  const [failedThumbnailUrl, setFailedThumbnailUrl] = useState<string | null>(null);

  const {
    courseId,
    courseName,
    thumbnailUrl,
    rating,
    studentCount,
    lectureCount,
    price,
    estimatedPrice,
    isFree,
    discountPercent,
    currency,
    monthlyPlan,
    href,
  } = useMemo(() => {
    const id = item?._id ? String(item._id) : "";
    const name = item?.name?.trim() || "Untitled Course";
    const rawThumb = item?.thumbnail?.url?.trim() || "";
    const safeRating = Math.min(5, Math.max(0, Number(item?.ratings) || 0));
    const safeStudents = Math.max(0, Math.floor(Number(item?.purchased) || 0));
    const safeLectures = Array.isArray(item?.courseData) ? item.courseData.length : 0;
    const pricing = getCoursePricing(item);
    const safePrice = pricing.amount;
    const safeEstimated = Math.max(0, Number(pricing.estimatedPrice) || 0);
    const free = safePrice === 0;
    const discount =
      !free && safeEstimated > safePrice
        ? Math.round(((safeEstimated - safePrice) / safeEstimated) * 100)
        : 0;

    return {
      courseId: id,
      courseName: name,
      thumbnailUrl: rawThumb,
      rating: safeRating,
      studentCount: safeStudents,
      lectureCount: safeLectures,
      price: safePrice,
      estimatedPrice: safeEstimated,
      isFree: free,
      discountPercent: discount,
      currency: pricing.currency,
      monthlyPlan: pricing.monthlyPlan,
      href: !isProfile ? `/course/${id}` : `/course-access/${id}`,
    };
  }, [item, isProfile]);

  const showImage = Boolean(thumbnailUrl) && failedThumbnailUrl !== thumbnailUrl;

  return (
    <Link
      href={courseId ? href : "#"}
      aria-label={`${isProfile ? "Open enrolled course" : "View course"}: ${courseName}`}
      className="group block h-full w-full max-w-sm mx-auto rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50 dark:focus-visible:ring-offset-neutral-950"
    >
      <article className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm transition-all duration-200 hover:border-[#37a39a]/60 hover:shadow-md">
        {/* Thumbnail */}
        <div className="relative h-48 w-full overflow-hidden border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
          {showImage ? (
            <img
              src={thumbnailUrl}
              alt={`${courseName} thumbnail`}
              loading="lazy"
              onError={() => setFailedThumbnailUrl(thumbnailUrl)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center gap-2 text-neutral-400 dark:text-neutral-600"
              aria-hidden="true"
            >
              <FiBookOpen size={28} />
              <span className="text-[11px] font-medium uppercase tracking-wider">
                No Thumbnail
              </span>
            </div>
          )}

          {/* Top Status / Pricing Badges */}
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {isProfile && (
                <span className="rounded-full bg-emerald-50/95 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 shadow-xs ring-1 ring-emerald-200/80 backdrop-blur-xs dark:bg-emerald-950/90 dark:text-emerald-300 dark:ring-emerald-800/80">
                  Enrolled
                </span>
              )}
              {!isProfile && isFree && (
                <span className="rounded-full bg-emerald-50/95 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 shadow-xs ring-1 ring-emerald-200/80 backdrop-blur-xs dark:bg-emerald-950/90 dark:text-emerald-300 dark:ring-emerald-800/80">
                  Free
                </span>
              )}
              {!isProfile && !isFree && monthlyPlan && (
                <span className="rounded-full bg-indigo-50/95 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 shadow-xs ring-1 ring-indigo-200/80 backdrop-blur-xs dark:bg-indigo-950/90 dark:text-indigo-300 dark:ring-indigo-800/80">
                  Monthly
                </span>
              )}
            </div>

            {!isProfile && discountPercent > 0 && (
              <span className="rounded-full bg-teal-50/95 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#37a39a] shadow-xs ring-1 ring-teal-200/80 backdrop-blur-xs dark:bg-teal-950/90 dark:ring-teal-800/80">
                -{discountPercent}%
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <h2 className="min-h-[2.75rem] line-clamp-2 text-base font-semibold leading-snug text-neutral-900 transition-colors group-hover:text-[#37a39a] dark:text-neutral-100">
            {courseName}
          </h2>

          {/* Rating & Students */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Ratings rating={rating} />
              <span className="font-mono text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {rating.toFixed(1)}
              </span>
            </div>

            {!isProfile && studentCount > 0 && (
              <div className="hidden items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400 sm:inline-flex">
                <FiUsers size={15} aria-hidden="true" />
                <span className="font-mono">{studentCount.toLocaleString()}</span>
                <span>Student{studentCount !== 1 ? "s" : ""}</span>
              </div>
            )}
          </div>

          {/* Footer Sub-panel: Price & Lecture Count */}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
            <div className="flex items-baseline gap-1.5">
              {isFree ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                  Free
                </span>
              ) : (
                <>
                  <span className="font-mono text-base font-semibold text-neutral-900 dark:text-neutral-100">
                    {formatCoursePrice(price, currency)}
                  </span>
                  {monthlyPlan && (
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      /mo
                    </span>
                  )}
                  {estimatedPrice > price && (
                    <span className="font-mono text-xs line-through text-neutral-400 dark:text-neutral-500">
                      {formatCoursePrice(estimatedPrice, currency)}
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-md bg-neutral-50 px-2 py-1 text-xs text-neutral-600 dark:bg-neutral-900/60 dark:text-neutral-400">
              <AiOutlineUnorderedList
                size={15}
                className="text-[#37a39a]"
                aria-hidden="true"
              />
              <span>
                <span className="font-mono font-medium text-neutral-900 dark:text-neutral-100">
                  {lectureCount}
                </span>{" "}
                Lecture{lectureCount !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
});

CourseCard.displayName = "CourseCard";

export default CourseCard;