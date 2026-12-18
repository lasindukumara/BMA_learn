"use client";

import React, { ComponentProps, FC, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Elements } from "@stripe/react-stripe-js";
import { format } from "timeago.js";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiAward,
  FiBookOpen,
  FiClock,
  FiCode,
  FiLifeBuoy,
  FiMessageSquare,
  FiUsers,
} from "react-icons/fi";
import { IoCheckmarkDoneOutline, IoCloseOutline } from "react-icons/io5";
import CoursePlayer from "@/app/utils/CoursePlayer";
import Ratings from "@/app/utils/Ratings";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import CourseContentList, { CourseContentItem } from "../Course2/CourseContentList";
import CheckOutForm from "../Payment/CheckOutForm";
import {
  CoursePrice,
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";

interface CourseBenefitOrPrerequisite {
  _id?: string;
  title?: string;
}

interface CourseReview {
  _id?: string;
  user?: {
    _id?: string;
    name?: string;
    avatar?: {
      url?: string;
    };
  };
  rating?: number;
  comment?: string;
  createdAt?: string | Date;
}

export interface CourseDetailData {
  _id: string;
  name?: string;
  title?: string;
  description?: string;
  categories?: string;
  price?: number | CoursePrice;
  estimatedPrice?: number;
  monthlyPlan?: boolean;
  demoUrl?: string;
  ratings?: number;
  purchased?: number;
  benefits?: CourseBenefitOrPrerequisite[];
  prerequisites?: CourseBenefitOrPrerequisite[];
  courseData?: CourseContentItem[];
  reviews?: CourseReview[];
}

interface EnrolledCourseEntry {
  _id?: string;
  courseId?: string;
  accessExpiresAt?: string | Date;
}

interface UserProfile {
  _id?: string;
  name?: string;
  email?: string;
  courses?: Array<string | EnrolledCourseEntry>;
}

export type CourseDetailsProps = {
  data?: { course?: CourseDetailData } | CourseDetailData | null;
  clientSecret: string;
  stripePromise: ComponentProps<typeof Elements>["stripe"];
  setRoute: (route: string) => void;
  setOpen: (open: boolean) => void;
};

const formatRelativeTime = (dateValue?: string | Date): string => {
  if (!dateValue) return "Just now";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Just now";
  try {
    return format(parsed);
  } catch {
    return "Just now";
  }
};

const ReviewAvatar: FC<{ name: string; avatarUrl?: string }> = ({
  name,
  avatarUrl,
}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const cleanUrl = avatarUrl?.trim() || "";
  const showImage = Boolean(cleanUrl) && failedUrl !== cleanUrl;
  const initials = (name.trim() || "U").slice(0, 2).toUpperCase();

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-teal-50 font-mono text-xs font-semibold text-[#37a39a] dark:border-neutral-800 dark:bg-teal-950/60">
      {showImage ? (
        <img
          src={cleanUrl}
          alt={`${name} avatar`}
          loading="lazy"
          onError={() => setFailedUrl(cleanUrl)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
};

const CourseDetails: FC<CourseDetailsProps> = ({
  data,
  clientSecret,
  stripePromise,
  setOpen: openAuthModal,
  setRoute,
}) => {
  const router = useRouter();
  const { data: userData } = useLoadUserQuery(undefined, {});
  const user: UserProfile | null = userData?.user ?? null;

  // UI-only state
  const [openCheckoutModal, setOpenCheckoutModal] = useState(false);

  // Safely unwrap either `{ course: ... }` or a direct course object without mutating props
  const course = useMemo<CourseDetailData | null>(() => {
    if (!data) return null;
    if ("course" in data && data.course) {
      return data.course;
    }
    return "_id" in data ? (data as CourseDetailData) : null;
  }, [data]);

  // Derived, safely guarded course metrics & lists
  const {
    courseName,
    price,
    estimatedPrice,
    isFree,
    discountPercent,
    currency,
    monthlyPlan,
    rating,
    formattedRating,
    studentCount,
    benefits,
    prerequisites,
    courseData,
    reversedReviews,
  } = useMemo(() => {
    const pricing = getCoursePricing(course ?? {});
    const safePrice = pricing.amount;
    const safeEstimated = Math.max(0, Number(pricing.estimatedPrice) || 0);
    const free = safePrice === 0;
    const discount =
      !free && safeEstimated > safePrice
        ? Math.round(((safeEstimated - safePrice) / safeEstimated) * 100)
        : 0;

    const safeRating = Math.min(5, Math.max(0, Number(course?.ratings) || 0));
    const ratingText = Number.isInteger(safeRating)
      ? safeRating.toFixed(1)
      : safeRating.toFixed(2);

    const safeReviews = Array.isArray(course?.reviews)
      ? [...course.reviews].reverse()
      : [];

    return {
      courseName: course?.name?.trim() || course?.title?.trim() || "Untitled Course",
      price: safePrice,
      estimatedPrice: safeEstimated,
      isFree: free,
      discountPercent: discount,
      currency: pricing.currency,
      monthlyPlan: pricing.monthlyPlan,
      rating: safeRating,
      formattedRating: ratingText,
      studentCount: Math.max(0, Math.floor(Number(course?.purchased) || 0)),
      benefits: Array.isArray(course?.benefits)
        ? course.benefits.filter((b) => Boolean(b?.title?.trim()))
        : [],
      prerequisites: Array.isArray(course?.prerequisites)
        ? course.prerequisites.filter((p) => Boolean(p?.title?.trim()))
        : [],
      courseData: Array.isArray(course?.courseData) ? course.courseData : [],
      reversedReviews: safeReviews,
    };
  }, [course]);

  const isPurchased = useMemo(() => {
    if (!user || !Array.isArray(user.courses) || !course?._id) return false;
    const now = Date.now();

    return user.courses.some((item) => {
      const enrolledCourseId =
        typeof item === "string" ? item : item?.courseId || item?._id;
      const expiresAt =
        typeof item === "string" ? undefined : item?.accessExpiresAt;

      if (enrolledCourseId !== course._id) return false;
      if (!expiresAt) return true;

      const expiryTime = new Date(expiresAt).getTime();
      return !Number.isNaN(expiryTime) && expiryTime > now;
    });
  }, [user, course?._id]);

  // Dismiss checkout modal with Escape key
  useEffect(() => {
    if (!openCheckoutModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenCheckoutModal(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openCheckoutModal]);

  const handleOrder = () => {
    if (user) {
      setOpenCheckoutModal(true);
    } else {
      setRoute("Login");
      openAuthModal(true);
    }
  };

  if (!course) {
    return (
      <div className="min-h-[60vh] bg-neutral-50 px-4 py-12 dark:bg-neutral-950">
        <div className="mx-auto max-w-md rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <FiAlertCircle size={22} aria-hidden="true" />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Course details unavailable
          </h1>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            We couldn&apos;t load this course&apos;s information. It may have been
            removed or moved.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/courses")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#37a39a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2f8f87]"
            >
              <FiArrowLeft size={16} aria-hidden="true" />
              Browse Courses
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Back Navigation */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-[#37a39a] dark:text-neutral-400 dark:hover:text-[#37a39a]"
          >
            <FiArrowLeft size={16} aria-hidden="true" />
            Back to Courses
          </Link>

          {isPurchased && (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              Enrolled
            </span>
          )}
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Course Content & Reviews */}
          <div className="space-y-6 lg:col-span-8">
            {/* Course Header Summary Card */}
            <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex flex-wrap items-center gap-2">
                {course.categories && (
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-[#37a39a] dark:bg-teal-950/60">
                    {course.categories}
                  </span>
                )}
                {monthlyPlan && !isFree && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    Monthly Plan
                  </span>
                )}
                {isFree && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                    Free Course
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {courseName}
              </h1>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-4 text-sm dark:border-neutral-800/80">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Ratings rating={rating} />
                  <span className="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                    {formattedRating}
                  </span>
                  <span className="text-neutral-500 dark:text-neutral-400">
                    (
                    <span className="font-mono">{reversedReviews.length}</span>{" "}
                    {reversedReviews.length === 1 ? "Review" : "Reviews"})
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                  <FiUsers size={15} className="text-[#37a39a]" aria-hidden="true" />
                  <span className="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                    {studentCount.toLocaleString()}
                  </span>
                  <span>{studentCount === 1 ? "Student" : "Students"}</span>
                </div>
              </div>
            </section>

            {/* What You Will Learn */}
            {benefits.length > 0 && (
              <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Learning Outcomes
                </p>
                <h2 className="mt-1 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  What you will learn from this course
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {benefits.map((item, index) => (
                    <li
                      key={item._id || index}
                      className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <IoCheckmarkDoneOutline
                        size={18}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#37a39a]"
                      />
                      <span>{item.title}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Prerequisites */}
            {prerequisites.length > 0 && (
              <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Requirements
                </p>
                <h2 className="mt-1 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  Prerequisites for starting this course
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {prerequisites.map((item, index) => (
                    <li
                      key={item._id || index}
                      className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <IoCheckmarkDoneOutline
                        size={18}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#37a39a]"
                      />
                      <span>{item.title}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Course Overview / Curriculum */}
            <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Curriculum
              </p>
              <h2 className="mt-1 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Course Overview
              </h2>
              <CourseContentList data={courseData} isDemo={true} />
            </section>

            {/* Course Description */}
            <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                About This Course
              </p>
              <h2 className="mt-1 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Course Details
              </h2>
              {course.description?.trim() ? (
                <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {course.description}
                </p>
              ) : (
                <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                  No detailed description provided yet.
                </p>
              )}
            </section>

            {/* Student Reviews */}
            <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4 dark:border-neutral-800/80">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Feedback
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                    Student Reviews
                  </h2>
                </div>

                <div className="flex items-center gap-2.5 rounded-lg bg-neutral-50 px-3 py-2 dark:bg-neutral-900/60">
                  <Ratings rating={rating} />
                  <span className="font-mono text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {formattedRating}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    ·{" "}
                    <span className="font-mono">{reversedReviews.length}</span>{" "}
                    {reversedReviews.length === 1 ? "Review" : "Reviews"}
                  </span>
                </div>
              </div>

              {reversedReviews.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-900 dark:text-neutral-500">
                    <FiMessageSquare size={18} aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    No reviews yet
                  </p>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Be the first student to share feedback after enrolling.
                  </p>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800/80">
                  {reversedReviews.map((review, index) => {
                    const reviewerName = review?.user?.name?.trim() || "Student";
                    const reviewRating = Math.min(
                      5,
                      Math.max(0, Number(review?.rating) || 0)
                    );

                    return (
                      <article
                        key={review?._id || index}
                        className="flex items-start gap-3.5 py-4 first:pt-2 last:pb-0"
                      >
                        <ReviewAvatar
                          name={reviewerName}
                          avatarUrl={review?.user?.avatar?.url}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                {reviewerName}
                              </h3>
                              <Ratings rating={reviewRating} />
                            </div>
                            <time className="text-xs text-neutral-500 dark:text-neutral-400">
                              {formatRelativeTime(review?.createdAt)}
                            </time>
                          </div>

                          {review?.comment && (
                            <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                              {review.comment}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Sticky Preview Player & Checkout Card */}
          <aside className="order-first h-fit lg:order-last lg:sticky lg:top-24 lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              {/* Demo Video Player */}
              <div className="border-b border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900">
                {course.demoUrl ? (
                  <CoursePlayer
                    videoUrl={course.demoUrl}
                    title={course.title || courseName}
                  />
                ) : (
                  <div className="flex aspect-video flex-col items-center justify-center gap-2 text-neutral-400 dark:text-neutral-600">
                    <FiBookOpen size={28} aria-hidden="true" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      No Preview Video
                    </span>
                  </div>
                )}
              </div>

              {/* Pricing & CTA */}
              <div className="space-y-5 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                      {isFree ? "Free" : formatCoursePrice(price, currency)}
                    </span>
                    {!isFree && monthlyPlan && (
                      <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        / month
                      </span>
                    )}
                    {!isFree && estimatedPrice > price && (
                      <span className="font-mono text-sm line-through text-neutral-400 dark:text-neutral-500">
                        {formatCoursePrice(estimatedPrice, currency)}
                      </span>
                    )}
                  </div>

                  {discountPercent > 0 && (
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#37a39a] dark:bg-teal-950/60">
                      {discountPercent}% Off
                    </span>
                  )}
                </div>

                {isPurchased ? (
                  <Link
                    href={`/course-access/${course._id}`}
                    className="flex w-full items-center justify-center rounded-lg bg-[#37a39a] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2f8f87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-950"
                  >
                    Enter Course
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleOrder}
                    className="flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#37a39a] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2f8f87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-950"
                  >
                    {isFree
                      ? "Enroll for Free"
                      : monthlyPlan
                      ? `Pay for One Month (${formatCoursePrice(price, currency)})`
                      : `Buy Now — ${formatCoursePrice(price, currency)}`}
                  </button>
                )}

                {/* Included Perks Sub-panel */}
                <div className="rounded-lg border border-neutral-200/80 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    This course includes
                  </p>
                  <ul className="space-y-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                    <li className="flex items-start gap-2.5">
                      <FiClock
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#37a39a]"
                      />
                      <span>
                        {monthlyPlan
                          ? "One month of access per payment; renew each month to maintain access"
                          : "Full lifetime access"}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FiAward
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#37a39a]"
                      />
                      <span>Certificate of completion</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FiLifeBuoy
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#37a39a]"
                      />
                      <span>Premium instructor &amp; community support</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FiCode
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#37a39a]"
                      />
                      <span>Source code &amp; downloadable resources</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Stripe Checkout Modal */}
      {openCheckoutModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setOpenCheckoutModal(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-950">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-900/60">
              <div className="min-w-0">
                <h2
                  id="checkout-modal-title"
                  className="text-base font-semibold text-neutral-900 dark:text-neutral-100"
                >
                  Complete Enrollment
                </h2>
                <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {courseName} ·{" "}
                  <span className="font-mono font-semibold text-[#37a39a]">
                    {isFree
                      ? "Free"
                      : `${formatCoursePrice(price, currency)}${monthlyPlan ? "/mo" : ""}`}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenCheckoutModal(false)}
                aria-label="Close checkout modal"
                className="cursor-pointer rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <IoCloseOutline size={20} aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="max-h-[80vh] overflow-y-auto p-5">
              {stripePromise && clientSecret ? (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckOutForm
                    setOpen={setOpenCheckoutModal}
                    data={course}
                    user={user}
                  />
                </Elements>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div
                    className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#37a39a] dark:border-neutral-800 dark:border-t-[#37a39a]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Preparing secure checkout...
                  </p>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Connecting to payment gateway
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetails;