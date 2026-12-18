"use client";

import React, { FC, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { format } from "timeago.js";
import { io, Socket } from "socket.io-client";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ExternalLink,
  FileText,
  MessageSquare,
  Star,
} from "lucide-react";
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
const socket: Socket | null =
  typeof window !== "undefined" && ENDPOINT
    ? io(ENDPOINT, { transports: ["websocket"] })
    : null;

interface UserSummary {
  _id?: string;
  name?: string;
  role?: string;
  avatar?: {
    url?: string;
  };
}

interface LessonLink {
  title?: string;
  url: string;
}

interface QuestionReplyItem {
  _id?: string;
  user?: UserSummary;
  answer?: string;
  createdAt?: string;
}

interface QuestionItem {
  _id: string;
  user?: UserSummary;
  question?: string;
  questionReplies?: QuestionReplyItem[];
  createdAt?: string;
}

interface LessonItem {
  _id?: string;
  title?: string;
  description?: string;
  videoUrl?: string;
  videoSection?: string;
  links?: LessonLink[];
  questions?: QuestionItem[];
}

interface ReviewReplyItem {
  _id?: string;
  user?: UserSummary;
  comment?: string;
  createdAt?: string;
}

interface ReviewItem {
  _id: string;
  user?: UserSummary;
  rating: number;
  comment?: string;
  commentReplies?: ReviewReplyItem[];
  createdAt?: string;
}

type Props = {
  data: LessonItem[];
  id: string;
  activeVideo: number;
  setActiveVideo: (activeVideo: number) => void;
  user: UserSummary;
  refetch: () => void;
};

const TABS = ["Overview", "Resources", "Q&A", "Reviews"] as const;

const padIndex = (index: number): string => String(index + 1).padStart(2, "0");

const formatRelativeTime = (date?: string): string => {
  if (!date) return "";
  try {
    return format(date);
  } catch {
    return "";
  }
};

const getErrorMessage = (err: unknown): string => {
  if (
    err &&
    typeof err === "object" &&
    "data" in err &&
    err.data &&
    typeof err.data === "object" &&
    "message" in err.data &&
    typeof (err.data as { message?: unknown }).message === "string"
  ) {
    return (err.data as { message: string }).message;
  }
  return "Something went wrong. Please try again.";
};

const getInitials = (name?: string): string => {
  if (!name?.trim()) return "NA";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const UserAvatar: FC<{
  url?: string;
  name?: string;
  size?: "sm" | "md";
}> = ({ url, name, size = "md" }) => {
  const dimensionClass = size === "sm" ? "w-8 h-8" : "w-10 h-10";
  const pxSize = size === "sm" ? 32 : 40;

  if (url) {
    return (
      <Image
        src={url}
        width={pxSize}
        height={pxSize}
        alt={name ? `${name} avatar` : "User avatar"}
        className={`${dimensionClass} object-cover border border-zinc-300 dark:border-zinc-700 bg-[#F4F3EF] dark:bg-[#111318] shrink-0`}
      />
    );
  }

  return (
    <div
      aria-label={name ? `${name} initials` : "User initials"}
      className={`${dimensionClass} border border-zinc-300 dark:border-zinc-700 bg-[#F4F3EF] dark:bg-[#111318] text-zinc-700 dark:text-zinc-300 font-mono text-[11px] font-semibold flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
};

const CourseContentMedia: FC<Props> = ({
  data = [],
  id,
  activeVideo,
  setActiveVideo,
  user,
  refetch,
}) => {
  const [activeBar, setActiveBar] = useState(0);
  const [question, setQuestion] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(0);
  const [answersByQuestion, setAnswersByQuestion] = useState<
    Record<string, string>
  >({});
  const lastAnsweredQuestionIdRef = useRef<string | null>(null);

  const [activeReplyReviewId, setActiveReplyReviewId] = useState<string | null>(
    null
  );
  const [reply, setReply] = useState("");

  const activeLesson = data?.[activeVideo];
  const totalLessons = data.length;
  const isFirstLesson = activeVideo <= 0;
  const isLastLesson = totalLessons === 0 || activeVideo >= totalLessons - 1;

  const [
    addNewQuestion,
    {
      isSuccess: questionSuccess,
      error: questionError,
      isLoading: questionCreationLoading,
    },
  ] = useAddNewQuestionMutation();

  const [
    addAnswerInQuestion,
    {
      isSuccess: answerSuccess,
      error: answerError,
      isLoading: answerCreationLoading,
    },
  ] = useAddAnswerInQuestionMutation();

  const [
    addReviewInCourse,
    {
      isSuccess: reviewSuccess,
      error: reviewError,
      isLoading: reviewCreationLoading,
    },
  ] = useAddReviewInCourseMutation();

  const { data: courseData, refetch: courseRefetch } = useGetCourseDetailsQuery(
    id,
    { refetchOnMountOrArgChange: true }
  );

  const [
    addReplyInReview,
    {
      isSuccess: replySuccess,
      error: replyError,
      isLoading: replyCreationLoading,
    },
  ] = useAddReplyInReviewMutation();

  const reviews: ReviewItem[] = useMemo(() => {
    const raw = courseData?.course?.reviews;
    return Array.isArray(raw) ? raw : [];
  }, [courseData]);

  const sortedReviews = useMemo(() => [...reviews].reverse(), [reviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return "0.0";
    const total = reviews.reduce(
      (sum, item) => sum + (Number(item.rating) || 0),
      0
    );
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const isReviewExists = useMemo(
    () =>
      Boolean(user?._id) &&
      reviews.some((item) => item?.user?._id === user._id),
    [reviews, user?._id]
  );

  const handleQuestionSubmit = () => {
    const trimmed = question.trim();
    if (!trimmed) {
      toast.error("Question can't be empty.");
      return;
    }
    if (!id) {
      toast.error("Course ID is missing.");
      return;
    }
    if (!activeLesson?._id) {
      toast.error("Lesson ID is missing or video data is unavailable.");
      return;
    }

    addNewQuestion({
      question: trimmed,
      courseId: id,
      contentId: activeLesson._id,
    });
  };

  const handleAnswerSubmit = (targetQuestionId: string) => {
    const trimmed = (answersByQuestion[targetQuestionId] || "").trim();
    if (!trimmed) {
      toast.error("Answer text is required.");
      return;
    }
    if (!id) {
      toast.error("Course ID is missing.");
      return;
    }
    if (!activeLesson?._id) {
      toast.error("Content ID is missing or video data is unavailable.");
      return;
    }
    if (!targetQuestionId) {
      toast.error("Question ID is missing.");
      return;
    }

    lastAnsweredQuestionIdRef.current = targetQuestionId;
    addAnswerInQuestion({
      answer: trimmed,
      courseId: id,
      contentId: activeLesson._id,
      questionId: targetQuestionId,
    });
  };

  const handleReviewSubmit = () => {
    if (rating < 1) {
      toast.error("Please select a star rating.");
      return;
    }
    const trimmed = review.trim();
    if (!trimmed) {
      toast.error("Review can't be empty.");
      return;
    }
    if (!id) {
      toast.error("Course ID is missing.");
      return;
    }

    addReviewInCourse({ review: trimmed, rating, courseId: id });
  };

  const handleReviewReplySubmit = (targetReviewId: string) => {
    if (replyCreationLoading) return;
    const trimmed = reply.trim();
    if (!trimmed) {
      toast.error("Reply can't be empty.");
      return;
    }

    addReplyInReview({
      comment: trimmed,
      courseId: id,
      reviewId: targetReviewId,
    });
  };

  // Question mutation feedback
  useEffect(() => {
    if (questionSuccess) {
      setQuestion("");
      refetch?.();
      toast.success("Question added successfully.");
      socket?.emit("notification", {
        title: "New Question Received",
        message: `You have a new question in ${activeLesson?.title || "a lesson"}`,
        userId: user?._id,
      });
    }
    if (questionError) {
      toast.error(getErrorMessage(questionError));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionSuccess, questionError]);

  // Answer mutation feedback
  useEffect(() => {
    if (answerSuccess) {
      const answeredId = lastAnsweredQuestionIdRef.current;
      if (answeredId) {
        setAnswersByQuestion((prev) => ({ ...prev, [answeredId]: "" }));
        lastAnsweredQuestionIdRef.current = null;
      }
      refetch?.();
      toast.success("Answer added successfully.");
      if (user?.role !== "admin") {
        socket?.emit("notification", {
          title: "New Reply Received",
          message: `You have a new question reply in ${activeLesson?.title || "a lesson"}`,
          userId: user?._id,
        });
      }
    }
    if (answerError) {
      toast.error(getErrorMessage(answerError));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answerSuccess, answerError]);

  // Review mutation feedback
  useEffect(() => {
    if (reviewSuccess) {
      setReview("");
      setRating(0);
      courseRefetch?.();
      toast.success("Review added successfully.");
      socket?.emit("notification", {
        title: "New Review Received",
        message: `You have a new review in ${activeLesson?.title || "a course"}`,
        userId: user?._id,
      });
    }
    if (reviewError) {
      toast.error(getErrorMessage(reviewError));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewSuccess, reviewError]);

  // Review reply mutation feedback
  useEffect(() => {
    if (replySuccess) {
      setReply("");
      setActiveReplyReviewId(null);
      courseRefetch?.();
      toast.success("Reply added successfully.");
    }
    if (replyError) {
      toast.error(getErrorMessage(replyError));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replySuccess, replyError]);

  const tabCounts: Record<(typeof TABS)[number], number | null> = {
    Overview: null,
    Resources: activeLesson?.links?.length ?? 0,
    "Q&A": activeLesson?.questions?.length ?? 0,
    Reviews: reviews.length,
  };

  if (totalLessons === 0) {
    return (
      <div className="w-full mx-auto px-4 sm:px-6 py-8">
        <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-10 text-center">
          <BookOpen className="w-6 h-6 mx-auto text-zinc-400 dark:text-zinc-600" />
          <p className="mt-2 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            No Lesson Selected
          </p>
          <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            Course videos and materials will appear here once published.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 py-6 text-zinc-900 dark:text-zinc-100">
      {/* Video Frame */}
      <div className="border border-zinc-300 dark:border-zinc-800 bg-black overflow-hidden">
        <CoursePlayer
          title={activeLesson?.title || ""}
          videoUrl={activeLesson?.videoUrl || ""}
        />
      </div>

      {/* Lesson Navigation Control Bar */}
      <div className="border border-t-0 border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] px-3 sm:px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          Lesson {padIndex(activeVideo)} / {String(totalLessons).padStart(2, "0")}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isFirstLesson}
            onClick={() => setActiveVideo(isFirstLesson ? 0 : activeVideo - 1)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors ${
              isFirstLesson
                ? "cursor-not-allowed opacity-45 border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-[#14171C] text-zinc-500"
                : "cursor-pointer border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-800 dark:text-zinc-200 hover:border-zinc-900 dark:hover:border-zinc-200"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Prev Lesson</span>
            <span className="sm:hidden">Prev</span>
          </button>

          <button
            type="button"
            disabled={isLastLesson}
            onClick={() =>
              setActiveVideo(isLastLesson ? activeVideo : activeVideo + 1)
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors ${
              isLastLesson
                ? "cursor-not-allowed opacity-45 border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-[#14171C] text-zinc-500"
                : "cursor-pointer border-emerald-800 dark:border-emerald-500 bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            }`}
          >
            <span className="hidden sm:inline">Next Lesson</span>
            <span className="sm:hidden">Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Lesson Title Header */}
      <div className="pt-5 pb-4">
        <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
          {activeLesson?.videoSection?.trim() || "Current Lesson"}
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight leading-snug text-zinc-900 dark:text-zinc-100">
          {activeLesson?.title || "Untitled Lesson"}
        </h1>
      </div>

      {/* Tabs Bar */}
      <div
        role="tablist"
        aria-label="Lesson details"
        className="w-full grid grid-cols-2 sm:grid-cols-4 border border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318]"
      >
        {TABS.map((label, index) => {
          const isActive = activeBar === index;
          const count = tabCounts[label];
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveBar(index)}
              className={`px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 border-zinc-300 dark:border-zinc-800 ${
                index % 2 === 1 ? "border-l" : ""
              } ${index >= 2 ? "border-t sm:border-t-0" : ""} ${
                index > 0 ? "sm:border-l" : ""
              } ${
                isActive
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-700 dark:text-zinc-300 hover:bg-[#ECEAE3] dark:hover:bg-[#171A21]"
              }`}
            >
              <span>{label}</span>
              {count !== null && (
                <span className="font-mono text-[10px] opacity-75">
                  ({count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-5">
        {/* Overview */}
        {activeBar === 0 && (
          <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-5 sm:p-6">
            <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
              Lesson Notes
            </p>
            {activeLesson?.description?.trim() ? (
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300">
                {activeLesson.description}
              </p>
            ) : (
              <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                No written overview has been added for this lesson yet.
              </p>
            )}
          </div>
        )}

        {/* Resources */}
        {activeBar === 1 && (
          <div className="space-y-2.5">
            {activeLesson?.links?.length ? (
              activeLesson.links.map((item, index) => (
                <a
                  key={`${item.url}-${index}`}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 px-4 py-3 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] hover:border-zinc-900 dark:hover:border-zinc-300 transition-colors"
                >
                  <span className="w-9 h-9 shrink-0 border border-zinc-300 dark:border-zinc-700 bg-[#F4F3EF] dark:bg-[#111318] flex items-center justify-center text-emerald-800 dark:text-emerald-400">
                    <FileText className="w-4 h-4" />
                  </span>

                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate group-hover:underline underline-offset-4">
                      {item.title || "Untitled Resource"}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                      {item.url}
                    </span>
                  </div>

                  <span className="hidden sm:inline-block shrink-0 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border border-zinc-300 dark:border-zinc-700 bg-[#F4F3EF] dark:bg-[#111318] text-zinc-600 dark:text-zinc-400">
                    Link
                  </span>

                  <ExternalLink className="w-4 h-4 shrink-0 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors" />
                </a>
              ))
            ) : (
              <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-8 text-center">
                <FileText className="w-5 h-5 mx-auto text-zinc-400 dark:text-zinc-600" />
                <p className="mt-2 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  No Resources
                </p>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  No downloadable files or external links are attached to this
                  lesson.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Q&A */}
        {activeBar === 2 && (
          <div className="space-y-5">
            {/* Composer */}
            <div className="border border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] p-4 sm:p-5">
              <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400 mb-3">
                Ask a Question
              </p>
              <div className="flex items-start gap-3">
                <UserAvatar url={user?.avatar?.url} name={user?.name} />
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={3}
                  placeholder="Write your question about this lesson..."
                  className="w-full resize-none border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] p-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-zinc-900 dark:focus:border-zinc-100 transition-colors"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  disabled={questionCreationLoading}
                  onClick={handleQuestionSubmit}
                  className={`px-4 py-2 text-xs font-medium border transition-colors ${
                    questionCreationLoading
                      ? "cursor-not-allowed opacity-60 border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                      : "cursor-pointer border-emerald-800 dark:border-emerald-500 bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  }`}
                >
                  {questionCreationLoading ? "Submitting..." : "Post Question"}
                </button>
              </div>
            </div>

            {/* Thread List */}
            <CommentReply
              questions={activeLesson?.questions || []}
              answersByQuestion={answersByQuestion}
              setAnswersByQuestion={setAnswersByQuestion}
              handleAnswerSubmit={handleAnswerSubmit}
              answerCreationLoading={answerCreationLoading}
            />
          </div>
        )}

        {/* Reviews */}
        {activeBar === 3 && (
          <div className="space-y-5">
            {!isReviewExists && (
              <div className="border border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] p-4 sm:p-5">
                <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400 mb-3">
                  Rate This Course
                </p>
                <div className="flex items-start gap-3">
                  <UserAvatar url={user?.avatar?.url} name={user?.name} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-3">
                      <div
                        className="flex items-center gap-1"
                        role="radiogroup"
                        aria-label="Course star rating"
                      >
                        {[1, 2, 3, 4, 5].map((value) => {
                          const filled = rating >= value;
                          return (
                            <button
                              key={value}
                              type="button"
                              aria-label={`Rate ${value} out of 5`}
                              aria-checked={rating === value}
                              role="radio"
                              onClick={() => setRating(value)}
                              className="p-0.5 cursor-pointer"
                            >
                              <Star
                                className={`w-5 h-5 transition-colors ${
                                  filled
                                    ? "fill-amber-500 text-amber-500"
                                    : "text-zinc-400 dark:text-zinc-600 hover:text-amber-500"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
                        {rating > 0 ? `${rating} / 5` : "Select rating"}
                      </span>
                    </div>

                    <textarea
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      rows={3}
                      placeholder="Share your feedback on this course..."
                      className="w-full resize-none border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] p-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-zinc-900 dark:focus:border-zinc-100 transition-colors"
                    />
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    disabled={reviewCreationLoading}
                    onClick={handleReviewSubmit}
                    className={`px-4 py-2 text-xs font-medium border transition-colors ${
                      reviewCreationLoading
                        ? "cursor-not-allowed opacity-60 border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                        : "cursor-pointer border-emerald-800 dark:border-emerald-500 bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                    }`}
                  >
                    {reviewCreationLoading ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              </div>
            )}

            {/* Reviews Summary Strip */}
            {reviews.length > 0 && (
              <div className="border border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  {reviews.length}{" "}
                  {reviews.length === 1 ? "Student Review" : "Student Reviews"}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-900 dark:text-zinc-100">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {averageRating} / 5.0
                </span>
              </div>
            )}

            {/* Reviews List */}
            {sortedReviews.length === 0 ? (
              <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-8 text-center">
                <Star className="w-5 h-5 mx-auto text-zinc-400 dark:text-zinc-600" />
                <p className="mt-2 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  No Reviews Yet
                </p>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  Be the first student to rate and review this course.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedReviews.map((item, index) => {
                  const isReplyingHere = activeReplyReviewId === item._id;
                  return (
                    <article
                      key={item._id || index}
                      className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-4 sm:p-5"
                    >
                      <div className="flex items-start gap-3">
                        <UserAvatar
                          url={item.user?.avatar?.url}
                          name={item.user?.name}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                              {item.user?.name || "Student"}
                            </h3>
                            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                              {formatRelativeTime(item.createdAt)}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <Ratings rating={item.rating} />
                            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                              {Number(item.rating || 0).toFixed(1)}
                            </span>
                          </div>
                          {item.comment && (
                            <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
                              {item.comment}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Admin reply toggle */}
                      {user?.role === "admin" && (
                        <div className="mt-3 pl-[52px]">
                          <button
                            type="button"
                            onClick={() => {
                              if (isReplyingHere) {
                                setActiveReplyReviewId(null);
                                setReply("");
                              } else {
                                setActiveReplyReviewId(item._id);
                                setReply("");
                              }
                            }}
                            className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-400 hover:underline underline-offset-4 cursor-pointer"
                          >
                            {isReplyingHere ? "Cancel Reply" : "Add Reply"}
                          </button>
                        </div>
                      )}

                      {/* Existing review replies */}
                      {item.commentReplies && item.commentReplies.length > 0 && (
                        <div className="mt-4 ml-4 sm:ml-[52px] pl-4 border-l-2 border-zinc-300 dark:border-zinc-700 space-y-2.5">
                          {item.commentReplies.map((replyItem, rIdx) => (
                            <div
                              key={replyItem._id || rIdx}
                              className="border border-zinc-200 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] p-3 flex items-start gap-2.5"
                            >
                              <UserAvatar
                                url={replyItem.user?.avatar?.url}
                                name={replyItem.user?.name}
                                size="sm"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                      {replyItem.user?.name || "Instructor"}
                                    </span>
                                    {replyItem.user?.role === "admin" && (
                                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                                    )}
                                  </div>
                                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                                    {formatRelativeTime(replyItem.createdAt)}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                                  {replyItem.comment}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Active admin reply composer */}
                      {isReplyingHere && (
                        <div className="mt-3 ml-4 sm:ml-[52px] flex items-stretch gap-2">
                          <input
                            type="text"
                            placeholder="Write your reply..."
                            value={reply}
                            onChange={(e) => setReply(e.target.value)}
                            className="flex-1 min-w-0 px-3 py-2 text-xs bg-white dark:bg-[#14171C] border border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors"
                          />
                          <button
                            type="button"
                            disabled={replyCreationLoading || !reply.trim()}
                            onClick={() => handleReviewReplySubmit(item._id)}
                            className={`px-3.5 py-2 text-xs font-medium border shrink-0 transition-colors ${
                              replyCreationLoading || !reply.trim()
                                ? "cursor-not-allowed opacity-50 border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                                : "cursor-pointer border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                            }`}
                          >
                            {replyCreationLoading ? "Sending..." : "Reply"}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface CommentReplyProps {
  questions: QuestionItem[];
  answersByQuestion: Record<string, string>;
  setAnswersByQuestion: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  handleAnswerSubmit: (questionId: string) => void;
  answerCreationLoading: boolean;
}

const CommentReply: FC<CommentReplyProps> = ({
  questions,
  answersByQuestion,
  setAnswersByQuestion,
  handleAnswerSubmit,
  answerCreationLoading,
}) => {
  if (!questions.length) {
    return (
      <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-8 text-center">
        <MessageSquare className="w-5 h-5 mx-auto text-zinc-400 dark:text-zinc-600" />
        <p className="mt-2 text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          No Questions Yet
        </p>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
          Ask the first question above to start a discussion for this lesson.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {questions.map((item, index) => (
        <CommentItem
          key={item._id || index}
          item={item}
          answerValue={answersByQuestion[item._id] || ""}
          onAnswerChange={(value) =>
            setAnswersByQuestion((prev) => ({ ...prev, [item._id]: value }))
          }
          onAnswerSubmit={() => handleAnswerSubmit(item._id)}
          answerCreationLoading={answerCreationLoading}
        />
      ))}
    </div>
  );
};

interface CommentItemProps {
  item: QuestionItem;
  answerValue: string;
  onAnswerChange: (value: string) => void;
  onAnswerSubmit: () => void;
  answerCreationLoading: boolean;
}

const CommentItem: FC<CommentItemProps> = ({
  item,
  answerValue,
  onAnswerChange,
  onAnswerSubmit,
  answerCreationLoading,
}) => {
  const [replyActive, setReplyActive] = useState(false);
  const replyCount = item?.questionReplies?.length ?? 0;

  return (
    <article className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <UserAvatar url={item?.user?.avatar?.url} name={item?.user?.name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {item?.user?.name || "Student"}
            </h3>
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              {formatRelativeTime(item?.createdAt)}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
            {item?.question || "No question text available."}
          </p>
        </div>
      </div>

      {/* Replies toggle bar */}
      <div className="mt-3 pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setReplyActive((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-emerald-800 dark:hover:text-emerald-400 transition-colors cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>
            {replyActive
              ? "Hide Replies"
              : replyCount > 0
                ? "View Replies"
                : "Add Reply"}
          </span>
          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            ({replyCount})
          </span>
        </button>
      </div>

      {/* Expanded replies + reply input */}
      {replyActive && (
        <div className="mt-4 ml-3 sm:ml-6 pl-4 border-l-2 border-zinc-300 dark:border-zinc-700 space-y-2.5">
          {item?.questionReplies?.map((replyItem, index) => (
            <div
              key={replyItem._id || index}
              className="border border-zinc-200 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] p-3 flex items-start gap-2.5"
            >
              <UserAvatar
                url={replyItem?.user?.avatar?.url}
                name={replyItem?.user?.name}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {replyItem?.user?.name || "Anonymous"}
                    </span>
                    {replyItem?.user?.role === "admin" && (
                      <>
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider bg-emerald-900 text-white border border-emerald-700">
                          Staff
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                    {formatRelativeTime(replyItem?.createdAt) || "Just now"}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                  {replyItem?.answer || "No reply provided."}
                </p>
              </div>
            </div>
          ))}

          <div className="pt-1 flex items-stretch gap-2">
            <input
              type="text"
              placeholder="Write a reply..."
              value={answerValue}
              onChange={(e) => onAnswerChange(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-white dark:bg-[#14171C] border border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors"
            />
            <button
              type="button"
              disabled={answerCreationLoading || !answerValue.trim()}
              onClick={onAnswerSubmit}
              className={`px-3.5 py-2 text-xs font-medium border shrink-0 transition-colors ${
                answerCreationLoading || !answerValue.trim()
                  ? "cursor-not-allowed opacity-50 border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                  : "cursor-pointer border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              }`}
            >
              {answerCreationLoading ? "Sending..." : "Reply"}
            </button>
          </div>
        </div>
      )}
    </article>
  );
};

export default CourseContentMedia;
