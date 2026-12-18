import { styles } from "@/app/styles/style";
import CoursePlayer from "@/app/utils/CoursePlayer";
import Ratings from "@/app/utils/Ratings";
import {
  useAddAnswerInQuestionMutation,
  useAddNewQuestionMutation,
  useAddReplyInReviewMutation,
  useAddReviewInCourseMutation,
  useGetCourseDetailsQuery,
} from "@/redux/features/courses/coursesApi";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  AiFillStar,
  AiOutlineArrowLeft,
  AiOutlineArrowRight,
  AiOutlineStar,
} from "react-icons/ai";
import { BiMessage } from "react-icons/bi";
import { VscVerifiedFilled } from "react-icons/vsc";
import { format } from "timeago.js";
import { io } from "socket.io-client";
import { FiExternalLink, FiFileText } from "react-icons/fi";

const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "";
const socket = io(ENDPOINT, { transports: ["websocket"] });

type Props = {
  data: any;
  id: string;
  activeVideo: number;
  setActiveVideo: (activeVideo: number) => void;
  user: any;
  refetch: any;
};

const TABS = ["Overview", "Resources", "Q&A", "Reviews"];

const CourseContentMedia = ({
  data,
  id,
  activeVideo,
  setActiveVideo,
  user,
  refetch,
}: Props) => {
  const [activeBar, setActiveBar] = useState(0);
  const [question, setQuestion] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(0);
  const [answer, setAnswer] = useState("");
  const [questionId, setQuestionId] = useState("");
  const [isReviewReply, setIsReviewReply] = useState(false);
  const [reply, setReply] = useState("");
  const [reviewId, setReviewId] = useState("");

  const [
    addNewQuestion,
    { isSuccess, error, isLoading: questionCreationLoading },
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
    { refetchOnMountOrArgChange: true },
  );

  const [
    addReplyInReview,
    {
      isSuccess: replySuccess,
      error: replyError,
      isLoading: replyCreationLoading,
    },
  ] = useAddReplyInReviewMutation();
  const course = courseData?.course;
  const isReviewExists = data?.reviews?.find(
    (item: any) => item.user._id === user._id,
  );

  const handleAnswerSubmit = () => {
    if (!answer) {
      toast.error("Answer text is required.");
      return;
    }

    if (!id) {
      toast.error("Course ID is missing.");
      return;
    }

    if (!data?.[activeVideo]?._id) {
      toast.error("Content ID is missing or video data is unavailable.");
      return;
    }

    if (!questionId) {
      toast.error("Question ID is missing.");
      return;
    }

    addAnswerInQuestion({
      answer,
      courseId: id,
      contentId: data[activeVideo]._id,
      questionId: questionId,
    });

    console.log("Answer submitted.");
  };

  const handleQuestionSubmit = () => {
    if (question.trim().length === 0) {
      toast.error("Question can't be empty");
      return;
    }

    if (!data[activeVideo]._id) {
      toast.error("content ID is missing");
      return;
    }

    if (!id) {
      toast.error("course ID is missing");
      return;
    }

    addNewQuestion({
      question,
      courseId: id,
      contentId: data[activeVideo]._id,
    });
  };

  useEffect(() => {
    if (isSuccess) {
      setQuestion("");
      refetch();
      toast.success("Question added successfully");
      socket.emit("notification", {
        title: "New Question Received",
        message: `You have a new question in ${data[activeVideo].title}`,
        userId: user._id,
      });
    }
    if (answerSuccess) {
      setAnswer("");
      refetch();
      toast.success("Answer added successfully");
      if (user.role !== "admin") {
        socket.emit("notification", {
          title: "New Reply Received",
          message: `You have a new question reply in ${data[activeVideo].title}`,
          userId: user._id,
        });
      }
    }

    if (answerError && "data" in answerError) {
      const errorMessage = answerError as any;
      toast.error(errorMessage.data?.message || "Something went wrong");
    }

    if (error || answerError) {
      if (error && "data" in error) {
        const errorMessage = error as any;
        toast.error(errorMessage.data.message || "Something went wrong");
      }

      if (reviewSuccess) {
        setReview("");
        setRating(1);
        courseRefetch();
        toast.success("Review added successfully");
        socket.emit("notification", {
          title: "New Review Received",
          message: `You have a new question in ${data[activeVideo].title}`,
          userId: user._id,
        });
      }

      if (reviewError) {
        if ("data" in reviewError) {
          const errorMessage = reviewError as any;
          toast.error(errorMessage.data.message || "Something went wrong");
        } else {
          toast.error("Unexpected error occurred");
        }
      }

      if (replySuccess) {
        setReply("");
        courseRefetch();
        toast.success("Reply added successfully");
      }

      if (replyError && "data" in replyError) {
        const errorMessage = replyError as any;
        toast.error(errorMessage.data.message);
      }
    }
  }, [
    isSuccess,
    error,
    answerSuccess,
    answerError,
    reviewSuccess,
    reviewError,
    replySuccess,
    replyError,
  ]);

  const handleReviewSubmit = async () => {
    if (review.trim().length === 0) {
      toast.error("Review can't be empty");
      return;
    }

    try {
      await addReviewInCourse({ review, rating, courseId: id }).unwrap();
      toast.success("Review submitted successfully!");
    } catch (err) {
      console.error("Review submission failed:", err);
      toast.error("Failed to submit review. Please try again.");
    }
  };

  const handleReviewReplySubmit = () => {
    if (replyCreationLoading) return;

    if (!reply.trim()) {
      toast.error("Reply can't be empty");
      return;
    }

    addReplyInReview({
      comment: reply,
      courseId: id,
      reviewId,
    });
  };

  return (
    <div className="w-full  mx-auto px-4 sm:px-6 py-6">
      <div className="rounded-2xl overflow-hidden shadow-lg shadow-black/5 dark:shadow-black/30 bg-white dark:bg-slate-900/60 ring-1 ring-slate-900/5 dark:ring-white/10">
        <CoursePlayer
          title={data[activeVideo]?.title}
          videoUrl={data[activeVideo]?.videoUrl}
        />
      </div>

      {/* Lesson navigation */}
      <div className="w-full flex items-center justify-between gap-3 mt-4">
        <button
          type="button"
          disabled={activeVideo === 0}
          onClick={() =>
            setActiveVideo(activeVideo === 0 ? 0 : activeVideo - 1)
          }
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all
            ${
              activeVideo === 0
                ? "cursor-not-allowed opacity-40 bg-slate-100 dark:bg-slate-800 text-slate-400"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95"
            }`}
        >
          <AiOutlineArrowLeft className="text-base" />
          <span className="hidden sm:inline">Prev Lesson</span>
          <span className="sm:hidden">Prev</span>
        </button>

        <button
          type="button"
          disabled={activeVideo === data.length - 1}
          onClick={() =>
            setActiveVideo(
              activeVideo === data.length - 1 ? activeVideo : activeVideo + 1,
            )
          }
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all
            ${
              activeVideo === data.length - 1
                ? "cursor-not-allowed opacity-40 bg-slate-100 dark:bg-slate-800 text-slate-400"
                : "bg-red-500 text-white hover:bg-red-600 active:scale-95 shadow-sm shadow-red-500/30"
            }`}
        >
          <span className="hidden sm:inline">Next Lesson</span>
          <span className="sm:hidden">Next</span>
          <AiOutlineArrowRight className="text-base" />
        </button>
      </div>

      <h1 className="pt-6 text-xl sm:text-2xl md:text-[26px] font-semibold tracking-tight text-slate-900 dark:text-white">
        {data[activeVideo]?.title}
      </h1>

      {/* Tabs */}
      <div className="w-full mt-4 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 p-1.5 flex flex-wrap gap-1 sm:gap-0 sm:flex-nowrap ring-1 ring-slate-900/5 dark:ring-white/5">
        {TABS.map((text, index) => (
          <button
            key={text}
            type="button"
            onClick={() => setActiveBar(index)}
            className={`flex-1 min-w-[45%] sm:min-w-0 text-center rounded-lg px-3 py-2.5 text-sm sm:text-[15px] font-medium transition-all duration-200
              ${
                activeBar === index
                  ? "bg-white dark:bg-slate-900 text-red-500 shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
          >
            {text}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeBar === 0 && (
        <p className="text-[15px] sm:text-[17px] leading-relaxed whitespace-pre-line mt-6 text-slate-700 dark:text-slate-300">
          {data[activeVideo]?.description}
        </p>
      )}

      {/* Resources */}
      {activeBar === 1 && (
        <div className="space-y-3 mt-6">
          {data[activeVideo]?.links?.length ? (
            data[activeVideo].links.map((item: any, index: number) => (
              <a
                key={index}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-md transition-all duration-200 group"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                  <FiFileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-slate-900 dark:text-white font-semibold text-[15px] sm:text-base truncate">
                    {item.title || "Untitled Resource"}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                    {item.url}
                  </span>
                </div>

                <FiExternalLink className="hidden sm:block flex-shrink-0 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />

                <span className="flex-shrink-0 text-[10px] font-semibold bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full tracking-wide">
                  LINK
                </span>
              </a>
            ))
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
              No resources available for this lesson.
            </p>
          )}
        </div>
      )}

      {/* Q&A */}
      {activeBar === 2 && (
        <div className="mt-6">
          <div className="flex w-full items-start gap-3 sm:gap-4">
            <Image
              src={user.avatar?.url ?? ""}
              width={44}
              height={44}
              alt="User Avatar"
              className="rounded-full w-11 h-11 object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm flex-shrink-0"
            />
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={4}
              placeholder="Write your question ..."
              className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-3 text-[15px] sm:text-base text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-red-400/50 focus:border-red-400 transition-all"
            />
          </div>
          <div className="w-full flex justify-end mt-3">
            <button
              type="button"
              disabled={questionCreationLoading}
              onClick={handleQuestionSubmit}
              className={`rounded-lg px-6 py-2.5 text-sm font-semibold text-white transition-all
                ${
                  questionCreationLoading
                    ? "bg-red-300 cursor-not-allowed"
                    : "bg-red-500 hover:bg-red-600 active:scale-95 shadow-sm shadow-red-500/30"
                }`}
            >
              {questionCreationLoading ? "Submitting..." : "Submit"}
            </button>
          </div>

          <div className="w-full h-px bg-slate-200 dark:bg-slate-700/60 my-6" />

          <CommentReply
            data={data}
            activeVideo={activeVideo}
            answer={answer}
            setAnswer={setAnswer}
            handleAnswerSubmit={handleAnswerSubmit}
            user={user}
            setQuestionId={setQuestionId}
            answerCreationLoading={answerCreationLoading}
          />
        </div>
      )}

      {/* Reviews */}
      {activeBar === 3 && (
        <div className="w-full mt-6">
          {!isReviewExists && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-4 sm:p-5">
              <div className="flex w-full items-start gap-3 sm:gap-4">
                <Image
                  src={
                    user.avatar?.url ??
                    "https://res.cloudinary.com/dshp9jnuy/image/upload/v1665822253/avatars/nrxsg8sd9iy10bbsoenn.png"
                  }
                  width={44}
                  height={44}
                  alt="User Avatar"
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm flex-shrink-0"
                />
                <div className="w-full">
                  <h5 className="text-base sm:text-lg font-medium text-slate-900 dark:text-white">
                    Give a Rating <span className="text-red-500">*</span>
                  </h5>
                  <div className="flex w-full py-2">
                    {[1, 2, 3, 4, 5].map((i) =>
                      rating >= i ? (
                        <AiFillStar
                          key={i}
                          className="mr-1 cursor-pointer transition-transform hover:scale-110"
                          color="rgb(246,186,0)"
                          size={24}
                          onClick={() => setRating(i)}
                        />
                      ) : (
                        <AiOutlineStar
                          key={i}
                          className="mr-1 cursor-pointer transition-transform hover:scale-110"
                          color="rgb(246,186,0)"
                          size={24}
                          onClick={() => setRating(i)}
                        />
                      ),
                    )}
                  </div>
                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    rows={4}
                    placeholder="Write your comment ..."
                    className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 p-3 text-[15px] sm:text-base text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-red-400/50 focus:border-red-400 transition-all"
                  />
                </div>
              </div>
              <div className="w-full flex justify-end mt-3">
                <button
                  type="button"
                  disabled={reviewCreationLoading}
                  onClick={handleReviewSubmit}
                  className={`rounded-lg px-6 py-2.5 text-sm font-semibold text-white transition-all
                    ${
                      reviewCreationLoading
                        ? "bg-red-300 cursor-not-allowed"
                        : "bg-red-500 hover:bg-red-600 active:scale-95 shadow-sm shadow-red-500/30"
                    }`}
                >
                  {reviewCreationLoading ? "Submitting..." : "Submit"}
                </button>
              </div>
            </div>
          )}

          <div className="w-full h-px bg-slate-200 dark:bg-slate-700/60 my-6" />

          <div className="w-full space-y-6">
            {course?.reviews && course.reviews.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
                No reviews yet. Be the first to share your thoughts.
              </p>
            )}

            {course?.reviews &&
              [...course.reviews].reverse().map((item: any, index: number) => (
                <div
                  key={index}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 p-4 sm:p-5"
                >
                  <div className="w-full flex gap-3">
                    <Image
                      src={
                        item.user?.avatar?.url ??
                        "https://res.cloudinary.com/dshp9jnuy/image/upload/v1665822253/avatars/nrxsg8sd9iy10bbsoenn.png"
                      }
                      width={44}
                      height={44}
                      alt="User Avatar"
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h1 className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-white">
                        {item.user?.name}
                      </h1>
                      <Ratings rating={item.rating} />
                      <p className="text-[15px] text-slate-700 dark:text-slate-300 mt-1">
                        {item.comment}
                      </p>
                      <small className="text-slate-400 dark:text-[#ffffff83]">
                        {format(item.createdAt)}
                      </small>
                    </div>
                  </div>

                  {user?.role === "admin" && (
                    <button
                      type="button"
                      className="ml-14 mt-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      onClick={() => {
                        setIsReviewReply(true);
                        setReviewId(item._id);
                      }}
                    >
                      Add Reply
                    </button>
                  )}

                  {item.commentReplies.map((i: any, index: number) => (
                    <div
                      key={index}
                      className="w-full flex gap-3 ml-6 sm:ml-14 mt-4"
                    >
                      <Image
                        src={
                          i.user.avatar?.url ??
                          "https://res.cloudinary.com/dshp9jnuy/image/upload/v1665822253/avatars/nrxsg8sd9iy10bbsoenn.png"
                        }
                        width={40}
                        height={40}
                        alt="User Avatar"
                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1 rounded-lg bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
                        <h5 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {i.user.name}
                        </h5>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {i.comment}
                        </p>
                        <small className="text-slate-400 dark:text-[#ffffff83]">
                          {format(i.createdAt)}
                        </small>
                      </div>
                    </div>
                  ))}

                  {isReviewReply && (
                    <div className="w-full flex relative mt-3 ml-6 sm:ml-14">
                      <input
                        type="text"
                        placeholder="Enter your reply ..."
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 pr-20 text-sm outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-all"
                      />
                      <button
                        type="button"
                        className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        onClick={handleReviewReplySubmit}
                      >
                        Submit
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

const CommentReply = ({
  data,
  activeVideo,
  answer,
  setAnswer,
  handleAnswerSubmit,
  user,
  setQuestionId,
  answerCreationLoading,
}: any) => {
  return (
    <div className="w-full space-y-5">
      {data[activeVideo]?.questions?.length ? (
        data[activeVideo].questions.map((item: any, index: number) => (
          <CommentItem
            key={index}
            data={data}
            activeVideo={activeVideo}
            item={item}
            index={index}
            answer={answer}
            setAnswer={setAnswer}
            setQuestionId={setQuestionId}
            handleAnswerSubmit={handleAnswerSubmit}
            answerCreationLoading={answerCreationLoading}
          />
        ))
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
          No questions yet. Ask the first one above.
        </p>
      )}
    </div>
  );
};

const CommentItem = ({
  data,
  activeVideo,
  item,
  answer,
  setAnswer,
  setQuestionId,
  handleAnswerSubmit,
  answerCreationLoading,
}: any) => {
  const [replyActive, setReplyActive] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 p-4 sm:p-5">
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          {item?.user?.avatar?.url ? (
            <Image
              src={item.user.avatar.url}
              width={44}
              height={44}
              alt="User avatar"
              className="w-11 h-11 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm"
            />
          ) : (
            <div className="w-11 h-11 bg-slate-600 rounded-full flex items-center justify-center">
              <h1 className="uppercase text-sm font-semibold text-white">
                {item?.user?.name?.slice(0, 2) ?? "NA"}
              </h1>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h5 className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-white">
            {item?.user.name}
          </h5>
          <p className="text-[15px] text-slate-700 dark:text-slate-300 mt-0.5">
            {item?.question || "No question data available at the moment."}
          </p>
          <small className="text-slate-400 dark:text-[#ffffff83]">
            {item.createdAt ? format(item.createdAt) : ""}
          </small>
        </div>
      </div>

      <div className="w-full flex items-center gap-1.5 mt-3 ml-14">
        <button
          type="button"
          className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          onClick={() => {
            setReplyActive(!replyActive);
            setQuestionId(item?._id);
          }}
        >
          {!replyActive
            ? item?.questionReplies?.length !== 0
              ? "All Replies"
              : "Add Reply"
            : "Hide Replies"}
        </button>

        <BiMessage
          size={16}
          className="ml-1 text-slate-400 dark:text-slate-500"
        />
        <span className="text-sm text-slate-400 dark:text-slate-500">
          {item?.questionReplies?.length ?? 0}
        </span>
      </div>

      {replyActive && (
        <div className="mt-4 space-y-4">
          {item?.questionReplies?.map((reply: any, index: number) => (
            <div
              key={index}
              className="w-full flex gap-3 ml-6 sm:ml-14 text-slate-800 dark:text-white"
            >
              <Image
                src={
                  reply?.user?.avatar?.url ??
                  "https://res.cloudinary.com/dshp9jnuy/image/upload/v1665822253/avatars/nrxsg8sd9iy10bbsoenn.png"
                }
                width={40}
                height={40}
                alt="User avatar"
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
              <div className="min-w-0 flex-1 rounded-lg bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
                <h5 className="text-sm font-semibold flex items-center gap-1">
                  {reply?.user?.name ?? "Anonymous"}
                  {reply?.user?.role === "admin" && (
                    <VscVerifiedFilled className="text-[#00a2ff]" />
                  )}
                </h5>
                <p className="text-sm">{reply?.answer ?? "No comment provided."}</p>
                <small className="text-slate-400 dark:text-[#ffffff83]">
                  {reply?.createdAt ? format(reply.createdAt, "en") : "Just now"}
                </small>
              </div>
            </div>
          ))}

          <div className="w-full flex relative ml-6 sm:ml-14">
            <input
              type="text"
              placeholder="Enter your reply ..."
              value={answer}
              onChange={(e: any) => setAnswer(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 pr-24 text-sm outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-all"
            />
            <button
              type="button"
              className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              onClick={handleAnswerSubmit}
              disabled={answerCreationLoading || answer === ""}
            >
              {answerCreationLoading ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseContentMedia;