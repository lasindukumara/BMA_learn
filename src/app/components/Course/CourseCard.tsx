"use client";

import React, { FC, memo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  CheckCircle2,
  PlayCircle,
  Star,
  Users,
} from "lucide-react";

interface Course {
  _id: string;
  name?: string;
  categories?: string;
  level?: string;
  thumbnail?: {
    url?: string;
  };
  ratings?: number;
  purchased?: number;
  courseData?: unknown[];
}

type Props = {
  item: Course;
  isProfile?: boolean;
};

const CourseCard: FC<Props> = memo(({ item }) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const courseName = item.name?.trim() || "Untitled Course";
  const categoryLabel = item.categories?.trim() || "General";
  const lectureCount = item.courseData?.length ?? 0;
  const studentCount = item.purchased ?? 0;
  const formattedRating =
    typeof item.ratings === "number" ? item.ratings.toFixed(1) : "0.0";

  const thumbnailUrl = item.thumbnail?.url?.trim() || "";
  const hasValidThumbnail = Boolean(thumbnailUrl && failedUrl !== thumbnailUrl);

  return (
    <Link
      href={`/Course/${item._id}`}
      aria-label={`Continue ${courseName}`}
      className="group block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400"
    >
      <article className="h-full w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] hover:border-zinc-900 dark:hover:border-zinc-300 transition-colors flex flex-col">
        {/* Thumbnail Frame */}
        <div className="relative aspect-video w-full bg-[#F4F3EF] dark:bg-[#111318] border-b border-zinc-300 dark:border-zinc-800 overflow-hidden">
          {hasValidThumbnail ? (
            <Image
              src={thumbnailUrl}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
              alt={`${courseName} thumbnail`}
              loading="lazy"
              onError={() => setFailedUrl(thumbnailUrl)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 gap-1.5">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
              <span className="text-[10px] font-mono uppercase tracking-wider">
                Course Module
              </span>
            </div>
          )}

          {/* Top Left Level Tag */}
          {item.level && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-[#FAF9F6]/95 dark:bg-[#0D0F12]/95 text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700">
              {item.level}
            </span>
          )}

          {/* Top Right Enrolled Badge */}
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-emerald-900 text-white border border-emerald-700 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
            Enrolled
          </span>
        </div>

        {/* Card Body */}
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="uppercase tracking-wider text-emerald-800 dark:text-emerald-400 truncate">
                {categoryLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 shrink-0">
                <Star
                  className="w-3 h-3 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
                {formattedRating}
              </span>
            </div>

            <h2 className="mt-2 text-base font-semibold tracking-tight leading-snug line-clamp-2 text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4">
              {courseName}
            </h2>

            <div className="mt-3 flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {lectureCount} {lectureCount === 1 ? "Lecture" : "Lectures"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {studentCount.toLocaleString()} Enrolled
              </span>
            </div>
          </div>

          {/* Footer Access Status & Action */}
          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
              Active Access
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-800 text-white group-hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:group-hover:bg-emerald-400 transition-colors">
              <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Continue</span>
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
});

CourseCard.displayName = "CourseCard";

export default CourseCard;
