"use client";

import React, { FC, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { io, Socket } from "socket.io-client";
import { format } from "timeago.js";
import {
  AiFillStar,
  AiOutlineArrowLeft,
  AiOutlineArrowRight,
  AiOutlineStar,
} from "react-icons/ai";
import { BiMessage } from "react-icons/bi";
import {
  FiBookOpen,
  FiExternalLink,
  FiFileText,
  FiMessageSquare,
  FiSend,
  FiStar,
} from "react-icons/fi";
import { VscVerifiedFilled } from "react-icons/vsc";
import CoursePlayer from "@/app/utils/CoursePlayer";
import Ratings from "@/app/utils/Ratings";
import {
  useAddAnswerInQuestionMutation,
  useAddNewQuestionMutation,
  useAddReplyInReviewMutation,
  useAddReviewInCourseMutation,
  useGetCourseDetailsQuery,
} from "@/redux/features/courses/coursesApi";

const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "";

interface UserSummary {
  _id?: string;
  name?: string;
  role?: string;
  avatar?: {
    url?: string;
  };
}

interface ResourceLink {
  _id?: string;
  title?: string;
  url?: string;
}

interface QuestionReplyItem {
  _id?: string;
  user?: UserSummary;
  answer?: string;
  createdAt?: string | Date;
}

interface QuestionItem {
  _id?: string;
  user?: UserSummary;
  question?: string;
  questionReplies?: QuestionReplyItem[];
  createdAt?: string | Date;
}

interface ReviewReplyItem {
  _id?: string;
  user?: UserSummary;
  comment?: string;
  createdAt?: string | Date;
}

interface ReviewItem {
  _id?: string;
  user?: UserSummary | string;
  rating?: number;
  comment?: string;
  commentReplies?: ReviewReplyItem[];
  createdAt?: string | Date;
}

export interface LessonContentItem {
  _id?: string;
  title?: string;
  description?: string;
  videoUrl?: string;
  videoSection?: string;
  links?: ResourceLink[];
  questions?: QuestionItem[];
}

export type CourseContentMediaProps = {
  data?: LessonContentItem[];
  id: string;
  activeVideo: number;
  setActiveVideo: (activeVideo: number) => void;
  user?: UserSummary | null;
  refetch?: () => unknown;
};

const TABS = ["Overview", "Resources", "Q&A", "Reviews"] as const;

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

const UserAvatar: FC<{
  name?: string;
  avatarUrl?: string;
  size?: "sm" | "md";
}> = ({ name, avatarUrl, size = "md" }) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const cleanUrl = avatarUrl?.trim() || "";
  const showImage = Boolean(cleanUrl) && failedUrl !== cleanUrl;
  const displayName = name?.trim() || "User";
  const initials = displayName.slice(0, 2).toUpperCase();
  const dimensions = size === "sm" ? "h-8 w-8 text-[11px]" : "h-10 w-10 text-xs";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-teal-50 font-mono font-semibold text-[#37a39a] dark:border-neutral-800 dark:bg-teal-950/60 ${dimensions}`}
    >
      {showImage ? (
        <img
          src={cleanUrl}
          alt={`${displayName} avatar`}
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

const CourseContentMedia: FC<CourseContentMediaProps> = ({
  data,
  id,
  activeVideo,
  setActiveVideo,
  user,
  refetch,
}) => {
  const socketRef = useRef<Socket | null>(null);

  // UI-only state
  const [activeBar, setActiveBar] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [activeReplyReviewId, setActiveReplyReviewId] = useState<string | null>(
    null
  );

  // Form states
  const [question, setQuestion] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(0);
  const [replyText, setReplyText] = useState("");

  // RTK Query hooks
  const [addNewQuestion, { isLoading: questionCreationLoading }] =
    useAddNewQuestionMutation();
  const [addAnswerInQuestion, { isLoading: answerCreationLoading }] =
    useAddAnswerInQuestionMutation();
  const [addReviewInCourse, { isLoading: reviewCreationLoading }] =
    useAddReviewInCourseMutation();
  const [addReplyInReview, { isLoading: replyCreationLoading }] =
    useAddReplyInReviewMutation();

  const { data: courseData, refetch: courseRefetch } = useGetCourseDetailsQuery(
    id,
    { skip: !id, refetchOnMountOrArgChange: true }
  );

  // Manage Socket.IO connection cleanly on client mount/unmount
  useEffect(() => {
    if (!ENDPOINT) return;
    const client = io(ENDPOINT, { transports: ["websocket"] });
    socketRef.current = client;

    return () => {
      client.disconnect();
      socketRef.current = null;
    };
  }, []);

  const emitNotification = (title: string, message: string) => {
    if (!socketRef.current || !user?._id) return;
    socketRef.current.emit("notification", {
      title,
      message,
      userId: user._id,
    });
  };

  // Safely guard API data
  const lessons = useMemo<LessonContentItem[]>(
    () => (Array.isArray(data) ? data : []),
    [data]
  );

  const safeActiveIndex = useMemo(() => {
    if (lessons.length === 0) return 0;
    return Math.min(Math.max(0, Number(activeVideo) || 0), lessons.length - 1);
  }, [lessons.length, activeVideo]);

  const currentLesson = lessons[safeActiveIndex];
  const lessonTitle = currentLesson?.title?.trim() || "Untitled Lesson";

  const resources = useMemo<ResourceLink[]>(
    () => (Array.isArray(currentLesson?.links) ? currentLesson.links : []),
    [currentLesson]
  );

  const questions = useMemo<QuestionItem[]>(
    () =>
      Array.isArray(currentLesson?.questions) ? currentLesson.questions : [],
    [currentLesson]
  );

  const course = courseData?.course;
  const reviews = useMemo<ReviewItem[]>(
    () => (Array.isArray(course?.reviews) ? [...course.reviews].reverse() : []),
    [course?.reviews]
  );

  const averageRating = useMemo(() => {
    const raw = Number(course?.ratings) || 0;
    return Math.min(5, Math.max(0, raw));
  }, [course?.ratings]);

  const isReviewExists = useMemo(() => {
    if (!user?._id || !Array.isArray(course?.reviews)) return false;
    return course.reviews.some((item: ReviewItem) => {
      const reviewerId =
        typeof item?.user === "string" ? item.user : item?.user?._id;
      return reviewerId === user._id;
    });
  }, [course?.reviews, user?._id]);

  // Mutation Handlers (unwrap + toast instead of useEffect watchers)
  const handleQuestionSubmit = async () => {
    const trimmed = question.trim();
    if (!trimmed) {
      toast.error("Question cannot be empty.");
      return;
    }
    if (!id) {
      toast.error("Course ID is missing.");
      return;
    }
    if (!currentLesson?._id) {
      toast.error("Lesson content ID is unavailable.");
      return;
    }

    try {
      await addNewQuestion({
        question: trimmed,
        courseId: id,
        contentId: currentLesson._id,
      }).unwrap();

      setQuestion("");
      await refetch?.();
      toast.success("Question added successfully.");
      emitNotification(
        "New Question Received",
        `You have a new question in ${lessonTitle}`
      );
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit question.");
    }
  };

  const handleAnswerSubmit = async (
    targetQuestionId: string,
    answerText: string
  ): Promise<boolean> => {
    const trimmed = answerText.trim();
    if (!trimmed) {
      toast.error("Answer text is required.");
      return false;
    }
    if (!id) {
      toast.error("Course ID is missing.");
      return false;
    }
    if (!currentLesson?._id) {
      toast.error("Lesson content ID is unavailable.");
      return false;
    }
    if (!targetQuestionId) {
      toast.error("Question ID is missing.");
      return false;
    }

    try {
      await addAnswerInQuestion({
        answer: trimmed,
        courseId: id,
        contentId: currentLesson._id,
        questionId: targetQuestionId,
      }).unwrap();

      await refetch?.();
      toast.success("Answer added successfully.");

      if (user?.role !== "admin") {
        emitNotification(
          "New Reply Received",
          `You have a new question reply in ${lessonTitle}`
        );
      }
      return true;
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit answer.");
      return false;
    }
  };

  const handleReviewSubmit = async () => {
    const trimmed = review.trim();
    if (rating < 1) {
      toast.error("Please select a star rating.");
      return;
    }
    if (!trimmed) {
      toast.error("Review comment cannot be empty.");
      return;
    }
    if (!id) {
      toast.error("Course ID is missing.");
      return;
    }

    try {
      await addReviewInCourse({
        review: trimmed,
        rating,
        courseId: id,
      }).unwrap();

      setReview("");
      setRating(0);
      setHoverRating(0);
      await courseRefetch();
      toast.success("Review submitted successfully.");
      emitNotification(
        "New Review Received",
        `You have a new review in ${lessonTitle}`
      );
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit review.");
    }
  };

  const handleReviewReplySubmit = async (targetReviewId: string) => {
    const trimmed = replyText.trim();
    if (replyCreationLoading) return;
    if (!trimmed) {
      toast.error("Reply cannot be empty.");
      return;
    }
    if (!id || !targetReviewId) {
      toast.error("Missing course or review ID.");
      return;
    }

    try {
      await addReplyInReview({
        comment: trimmed,
        courseId: id,
        reviewId: targetReviewId,
      }).unwrap();

      setReplyText("");
      setActiveReplyReviewId(null);
      await courseRefetch();
      toast.success("Reply added successfully.");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit reply.");
    }
  };

  const tabCounts: Array<number | null> = [
    null,
    resources.length,
    questions.length,
    reviews.length,
  ];

  const isFirstLesson = safeActiveIndex <= 0;
  const isLastLesson =
    lessons.length === 0 || safeActiveIndex >= lessons.length - 1;

  if (lessons.length === 0) {
    return (
      <div className="mx-auto w-full px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-12 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-[#37a39a] dark:bg-teal-950/60">
            <FiBookOpen size={20} aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            No lesson content available
          </h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Video lessons and resources will appear here once published.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full space-y-6 px-4 py-6 sm:px-6">
      {/* Video Player Card */}
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <CoursePlayer
          title={lessonTitle}
          videoUrl={currentLesson?.videoUrl ?? ""}
        />
      </div>

      {/* Lesson Navigation Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={isFirstLesson}
          onClick={() => setActiveVideo(Math.max(0, safeActiveIndex - 1))}
          aria-label="Go to previous lesson"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] disabled:cursor-not-allowed disabled:opacity-45 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-900"
        >
          <AiOutlineArrowLeft size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Prev Lesson</span>
          <span className="sm:hidden">Prev</span>
        </button>

        <span className="rounded-full bg-neutral-100 px-3 py-1 font-mono text-xs font-semibold text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
          Lesson {safeActiveIndex + 1} / {lessons.length}
        </span>

        <button
          type="button"
          disabled={isLastLesson}
          onClick={() =>
            setActiveVideo(Math.min(lessons.length - 1, safeActiveIndex + 1))
          }
          aria-label="Go to next lesson"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#37a39a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2f8f87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 dark:focus-visible:ring-offset-neutral-950"
        >
          <span className="hidden sm:inline">Next Lesson</span>
          <span className="sm:hidden">Next</span>
          <AiOutlineArrowRight size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Lesson Heading */}
      <div className="space-y-1.5">
        {currentLesson?.videoSection && (
          <p className="text-xs font-semibold uppercase tracking-wider text-[#37a39a]">
            {currentLesson.videoSection}
          </p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          {lessonTitle}
        </h1>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Lesson details"
        className="grid grid-cols-2 gap-1 rounded-xl border border-neutral-200 bg-neutral-50 p-1.5 sm:grid-cols-4 dark:border-neutral-800 dark:bg-neutral-900/60"
      >
        {TABS.map((label, index) => {
          const isActive = activeBar === index;
          const count = tabCounts[index];

          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveBar(index)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] ${
                isActive
                  ? "bg-white text-[#37a39a] shadow-xs ring-1 ring-neutral-200/80 dark:bg-neutral-950 dark:ring-neutral-800"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              }`}
            >
              <span>{label}</span>
              {count !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                    isActive
                      ? "bg-teal-50 text-[#37a39a] dark:bg-teal-950/60"
                      : "bg-neutral-200/70 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 0: Overview */}
      {activeBar === 0 && (
        <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Lesson Overview
          </p>
          {currentLesson?.description?.trim() ? (
            <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
              {currentLesson.description}
            </p>
          ) : (
            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
              No overview provided for this lesson.
            </p>
          )}
        </section>
      )}

      {/* Tab 1: Resources */}
      {activeBar === 1 && (
        <section className="space-y-3">
          {resources.length > 0 ? (
            resources.map((item, index) => (
              <a
                key={item._id || index}
                href={item.url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3.5 rounded-xl border border-neutral-200 bg-white px-4 py-3.5 shadow-sm transition-colors hover:border-[#37a39a]/60 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-[#37a39a]/60"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#37a39a] dark:bg-teal-950/60">
                  <FiFileText size={18} aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-neutral-900 transition-colors group-hover:text-[#37a39a] dark:text-neutral-100">
                    {item.title?.trim() || "Untitled Resource"}
                  </p>
                  <p className="truncate font-mono text-xs text-neutral-500 dark:text-neutral-400">
                    {item.url || "No URL provided"}
                  </p>
                </div>

                <span className="hidden rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 sm:inline-flex dark:bg-blue-950/60 dark:text-blue-400">
                  Link
                </span>
                <FiExternalLink
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-neutral-400 transition-colors group-hover:text-[#37a39a] dark:text-neutral-500"
                />
              </a>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-10 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-900 dark:text-neutral-500">
                <FiFileText size={18} aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                No resources attached
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Reference links and downloadable materials for this lesson will
                appear here.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Q&A */}
      {activeBar === 2 && (
        <section className="space-y-5">
          {/* Ask a Question Form */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Ask a Question
            </p>
            <div className="flex items-start gap-3">
              <UserAvatar name={user?.name} avatarUrl={user?.avatar?.url} />
              <div className="min-w-0 flex-1 space-y-3">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={3}
                  placeholder="Write your question about this lesson..."
                  aria-label="Write your question"
                  className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-neutral-950"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={questionCreationLoading || !question.trim()}
                    onClick={handleQuestionSubmit}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#37a39a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2f8f87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FiSend size={14} aria-hidden="true" />
                    {questionCreationLoading ? "Submitting..." : "Post Question"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Questions Thread List */}
          <CommentReply
            questions={questions}
            onAnswerSubmit={handleAnswerSubmit}
            answerCreationLoading={answerCreationLoading}
          />
        </section>
      )}

      {/* Tab 3: Reviews */}
      {activeBar === 3 && (
        <section className="space-y-5">
          {/* Course Rating Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-900/60">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Course Feedback
              </p>
              <p className="mt-0.5 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                <span className="font-mono">{averageRating.toFixed(1)}</span>{" "}
                Average Rating ·{" "}
                <span className="font-mono">{reviews.length}</span>{" "}
                {reviews.length === 1 ? "Review" : "Reviews"}
              </p>
            </div>
            <Ratings rating={averageRating} />
          </div>

          {/* Submit Review Form */}
          {!isReviewExists && (
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex items-start gap-3">
                <UserAvatar name={user?.name} avatarUrl={user?.avatar?.url} />
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                      Give a Rating <span className="text-red-500">*</span>
                    </p>
                    <div
                      className="mt-2 flex items-center gap-1"
                      role="radiogroup"
                      aria-label="Course star rating"
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      {[1, 2, 3, 4, 5].map((starValue) => {
                        const isFilled = (hoverRating || rating) >= starValue;
                        return (
                          <button
                            key={starValue}
                            type="button"
                            role="radio"
                            aria-checked={rating === starValue}
                            aria-label={`Rate ${starValue} out of 5`}
                            onClick={() => setRating(starValue)}
                            onMouseEnter={() => setHoverRating(starValue)}
                            className="cursor-pointer rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a]"
                          >
                            {isFilled ? (
                              <AiFillStar
                                size={22}
                                className="text-amber-400"
                                aria-hidden="true"
                              />
                            ) : (
                              <AiOutlineStar
                                size={22}
                                className="text-neutral-300 dark:text-neutral-600"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                      {rating > 0 && (
                        <span className="ml-2 font-mono text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                          {rating}/5
                        </span>
                      )}
                    </div>
                  </div>

                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    rows={3}
                    placeholder="Share your experience with this course..."
                    aria-label="Write your review"
                    className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-neutral-950"
                  />

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={
                        reviewCreationLoading || rating < 1 || !review.trim()
                      }
                      onClick={handleReviewSubmit}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#37a39a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2f8f87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37a39a] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {reviewCreationLoading
                        ? "Submitting..."
                        : "Submit Review"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-10 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-900 dark:text-neutral-500">
                <FiStar size={18} aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                No reviews yet
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Be the first student to share your feedback.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((item, index) => {
                const reviewer =
                  typeof item.user === "object" && item.user !== null
                    ? item.user
                    : undefined;
                const reviewerName = reviewer?.name?.trim() || "Student";
                const reviewReplies = Array.isArray(item.commentReplies)
                  ? item.commentReplies
                  : [];
                const itemId = item._id || `review-${index}`;
                const isReplyingHere =
                  Boolean(item._id) && activeReplyReviewId === item._id;

                return (
                  <article
                    key={itemId}
                    className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar
                        name={reviewerName}
                        avatarUrl={reviewer?.avatar?.url}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                              {reviewerName}
                            </h3>
                            <Ratings
                              rating={Math.min(
                                5,
                                Math.max(0, Number(item.rating) || 0)
                              )}
                            />
                          </div>
                          <time className="text-xs text-neutral-500 dark:text-neutral-400">
                            {formatRelativeTime(item.createdAt)}
                          </time>
                        </div>

                        {item.comment && (
                          <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                            {item.comment}
                          </p>
                        )}

                        {user?.role === "admin" && item._id && (
                          <div className="mt-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (isReplyingHere) {
                                  setActiveReplyReviewId(null);
                                  setReplyText("");
                                } else {
                                  setActiveReplyReviewId(item._id!);
                                  setReplyText("");
                                }
                              }}
                              className="cursor-pointer text-xs font-semibold text-[#37a39a] transition-colors hover:text-[#2f8f87] hover:underline"
                            >
                              {isReplyingHere ? "Cancel Reply" : "Add Reply"}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Review Replies */}
                    {reviewReplies.length > 0 && (
                      <div className="mt-4 space-y-3 border-l-2 border-neutral-200 pl-4 sm:ml-12 dark:border-neutral-800">
                        {reviewReplies.map((replyItem, replyIndex) => {
                          const replyAuthor =
                            replyItem?.user?.name?.trim() || "Admin";
                          return (
                            <div
                              key={replyItem._id || replyIndex}
                              className="flex items-start gap-2.5 rounded-lg bg-neutral-50 p-3 dark:bg-neutral-900/60"
                            >
                              <UserAvatar
                                size="sm"
                                name={replyAuthor}
                                avatarUrl={replyItem?.user?.avatar?.url}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                                      {replyAuthor}
                                    </span>
                                    {replyItem?.user?.role === "admin" && (
                                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-[#37a39a] dark:bg-teal-950/60">
                                        <VscVerifiedFilled
                                          size={12}
                                          aria-hidden="true"
                                        />
                                        Admin
                                      </span>
                                    )}
                                  </div>
                                  <time className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                    {formatRelativeTime(replyItem?.createdAt)}
                                  </time>
                                </div>
                                <p className="mt-1 whitespace-pre-line break-words text-sm text-neutral-700 dark:text-neutral-300">
                                  {replyItem?.comment}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Scoped Admin Reply Input */}
                    {isReplyingHere && item._id && (
                      <div className="mt-3 flex flex-col gap-2 pl-0 sm:ml-12 sm:flex-row">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleReviewReplySubmit(item._id!);
                            }
                          }}
                          placeholder="Write an instructor reply..."
                          aria-label="Reply to review"
                          className="w-full flex-1 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-neutral-950"
                        />
                        <button
                          type="button"
                          disabled={replyCreationLoading || !replyText.trim()}
                          onClick={() => handleReviewReplySubmit(item._id!)}
                          className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#37a39a] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2f8f87] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {replyCreationLoading ? "Submitting..." : "Submit"}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

interface CommentReplyProps {
  questions: QuestionItem[];
  onAnswerSubmit: (questionId: string, answerText: string) => Promise<boolean>;
  answerCreationLoading: boolean;
}

const CommentReply: FC<CommentReplyProps> = ({
  questions,
  onAnswerSubmit,
  answerCreationLoading,
}) => {
  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-10 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-900 dark:text-neutral-500">
          <FiMessageSquare size={18} aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          No questions yet
        </p>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          Ask the first question about this lesson above.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {questions.map((item, index) => (
        <CommentItem
          key={item._id || `question-${index}`}
          item={item}
          onAnswerSubmit={onAnswerSubmit}
          answerCreationLoading={answerCreationLoading}
        />
      ))}
    </div>
  );
};

interface CommentItemProps {
  item: QuestionItem;
  onAnswerSubmit: (questionId: string, answerText: string) => Promise<boolean>;
  answerCreationLoading: boolean;
}

const CommentItem: FC<CommentItemProps> = ({
  item,
  onAnswerSubmit,
  answerCreationLoading,
}) => {
  const [replyActive, setReplyActive] = useState(false);
  const [localAnswer, setLocalAnswer] = useState("");
  const [isSubmittingThis, setIsSubmittingThis] = useState(false);

  const replies = Array.isArray(item.questionReplies)
    ? item.questionReplies
    : [];
  const authorName = item?.user?.name?.trim() || "Student";

  const handleSubmit = async () => {
    if (!item?._id || !localAnswer.trim()) return;
    setIsSubmittingThis(true);
    const succeeded = await onAnswerSubmit(item._id, localAnswer);
    setIsSubmittingThis(false);
    if (succeeded) {
      setLocalAnswer("");
    }
  };

  return (
    <article className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-start gap-3">
        <UserAvatar name={authorName} avatarUrl={item?.user?.avatar?.url} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {authorName}
            </h3>
            <time className="text-xs text-neutral-500 dark:text-neutral-400">
              {formatRelativeTime(item?.createdAt)}
            </time>
          </div>
          <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {item?.question || "No question text available."}
          </p>
        </div>
      </div>

      {/* Replies Toggle */}
      <div className="mt-3 flex items-center gap-2 sm:pl-13">
        <button
          type="button"
          onClick={() => setReplyActive((prev) => !prev)}
          aria-expanded={replyActive}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#37a39a] dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-[#37a39a]"
        >
          <BiMessage size={15} aria-hidden="true" />
          <span>
            {replyActive
              ? "Hide Replies"
              : replies.length > 0
              ? "View Replies"
              : "Add Reply"}
          </span>
          <span className="rounded-full bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
            {replies.length}
          </span>
        </button>
      </div>

      {/* Replies Thread & Scoped Reply Input */}
      {replyActive && (
        <div className="mt-4 space-y-3 border-l-2 border-neutral-200 pl-4 sm:ml-12 dark:border-neutral-800">
          {replies.map((replyItem, index) => {
            const replyAuthor = replyItem?.user?.name?.trim() || "Anonymous";
            return (
              <div
                key={replyItem._id || index}
                className="flex items-start gap-2.5 rounded-lg bg-neutral-50 p-3 dark:bg-neutral-900/60"
              >
                <UserAvatar
                  size="sm"
                  name={replyAuthor}
                  avatarUrl={replyItem?.user?.avatar?.url}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        {replyAuthor}
                      </span>
                      {replyItem?.user?.role === "admin" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-[#37a39a] dark:bg-teal-950/60">
                          <VscVerifiedFilled size={12} aria-hidden="true" />
                          Admin
                        </span>
                      )}
                    </div>
                    <time className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {formatRelativeTime(replyItem?.createdAt)}
                    </time>
                  </div>
                  <p className="mt-1 whitespace-pre-line break-words text-sm text-neutral-700 dark:text-neutral-300">
                    {replyItem?.answer || "No reply text provided."}
                  </p>
                </div>
              </div>
            );
          })}

          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <input
              type="text"
              value={localAnswer}
              onChange={(e) => setLocalAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Write a reply..."
              aria-label="Reply to question"
              className="w-full flex-1 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#37a39a] dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-neutral-950"
            />
            <button
              type="button"
              onClick={handleSubmit}
              disabled={
                answerCreationLoading || isSubmittingThis || !localAnswer.trim()
              }
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#37a39a] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2f8f87] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmittingThis ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      )}
    </article>
  );
};

export default CourseContentMedia;