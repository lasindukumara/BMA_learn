"use client";

import React, { useState, useRef } from "react";
import {
  useSendFeedbackMutation,
  FeedbackType,
} from "@/redux/features/Feedback/FeedbackApi";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/solid";
import {
  X,
  Bug,
  Lightbulb,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Send,
  Loader2,
  GripVertical,
} from "lucide-react";

const MIN_MESSAGE_LENGTH = 3;
const MAX_MESSAGE_LENGTH = 2000;

const CATEGORY_OPTIONS: {
  id: FeedbackType;
  label: string;
  description: string;
  icon: typeof Bug;
  activeStyles: string;
  iconActiveStyles: string;
}[] = [
  {
    id: "bug",
    label: "Bug",
    description: "Report an issue",
    icon: Bug,
    activeStyles:
      "border-rose-500 bg-rose-50/80 text-rose-700 ring-1 ring-rose-500/30 dark:border-rose-500/70 dark:bg-rose-500/15 dark:text-rose-300",
    iconActiveStyles: "text-rose-600 dark:text-rose-400",
  },
  {
    id: "suggestion",
    label: "Suggestion",
    description: "Request a feature",
    icon: Lightbulb,
    activeStyles:
      "border-amber-500 bg-amber-50/80 text-amber-700 ring-1 ring-amber-500/30 dark:border-amber-500/70 dark:bg-amber-500/15 dark:text-amber-300",
    iconActiveStyles: "text-amber-600 dark:text-amber-400",
  },
  {
    id: "feedback",
    label: "General",
    description: "Share thoughts",
    icon: MessageSquare,
    activeStyles:
      "border-blue-600 bg-blue-50/80 text-blue-700 ring-1 ring-blue-600/30 dark:border-blue-500/70 dark:bg-blue-500/15 dark:text-blue-300",
    iconActiveStyles: "text-blue-600 dark:text-blue-400",
  },
];

export default function FeedbackModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>("feedback");
  const [message, setMessage] = useState("");

  // --- Vertical Edge-Drag State (null = default 75% down the right edge) ---
  const [yPos, setYPos] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const didDragRef = useRef(false);

  const [sendFeedback, { isLoading, isSuccess, isError, error, reset }] =
    useSendFeedbackMutation();

  const trimmedLength = message.trim().length;
  const isMessageValid =
    trimmedLength >= MIN_MESSAGE_LENGTH && trimmedLength <= MAX_MESSAGE_LENGTH;

  const errorMessage =
    (error as { data?: { message?: string } } | undefined)?.data?.message ||
    "Something went wrong. Please try again.";

  const clampY = (clientY: number, offsetY: number) => {
    const buttonHeight = buttonRef.current?.offsetHeight ?? 44;
    return Math.max(
      16,
      Math.min(clientY - offsetY, window.innerHeight - buttonHeight - 16),
    );
  };

  // --- Mouse Drag (Vertical along right border) ---
  const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isOpen || !buttonRef.current) return;
    didDragRef.current = false;

    const rect = buttonRef.current.getBoundingClientRect();
    const offsetY = e.clientY - rect.top;
    const startClientY = e.clientY;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (Math.abs(moveEvent.clientY - startClientY) > 4) {
        didDragRef.current = true;
        setIsDragging(true);
      }
      if (didDragRef.current) {
        setYPos(clampY(moveEvent.clientY, offsetY));
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // --- Touch Drag (Vertical along right border) ---
  const handleTouchStart = (e: React.TouchEvent<HTMLButtonElement>) => {
    if (isOpen || !buttonRef.current) return;
    didDragRef.current = false;

    const touch = e.touches[0];
    const rect = buttonRef.current.getBoundingClientRect();
    const offsetY = touch.clientY - rect.top;
    const startClientY = touch.clientY;

    const handleTouchMove = (moveEvent: TouchEvent) => {
      const currentTouch = moveEvent.touches[0];
      if (Math.abs(currentTouch.clientY - startClientY) > 4) {
        didDragRef.current = true;
        setIsDragging(true);
      }
      if (didDragRef.current) {
        setYPos(clampY(currentTouch.clientY, offsetY));
      }
    };

    const handleTouchEnd = () => {
      setIsDragging(false);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };

    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("touchend", handleTouchEnd);
  };

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      didDragRef.current = false;
      return;
    }
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setMessage("");
    setType("feedback");
    reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMessageValid) return;

    try {
      await sendFeedback({ type, message: message.trim() }).unwrap();
    } catch (err) {
      console.error("Failed to save feedback: ", err);
    }
  };

  return (
    <>
      {/* Border-Docked Half-Pill Trigger */}
      <button
        ref={buttonRef}
        type="button"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onClick={handleButtonClick}
        style={{
          top: yPos !== null ? `${yPos}px` : "75%",
        }}
        aria-label="Share Feedback"
        className={`group fixed right-0 z-40 flex items-center rounded-l-full rounded-r-none border border-r-0 border-blue-500/30 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-medium pl-2.5 pr-3 py-2.5 shadow-lg shadow-blue-950/20 transition-all duration-200 select-none touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 ${
          isDragging
            ? "cursor-grabbing scale-[1.02] bg-blue-700 shadow-xl"
            : "cursor-pointer"
        }`}
      >
        <GripVertical className="h-3.5 w-3.5 text-blue-200/70 mr-1 shrink-0 pointer-events-none" />
        <ChatBubbleLeftRightIcon className="h-5 w-5 shrink-0 pointer-events-none" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 ease-out group-hover:max-w-[130px] group-hover:ml-2 group-hover:opacity-100 text-sm font-medium pointer-events-none">
          Share Feedback
        </span>
      </button>

      {/* Full Screen Overlay Container */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/50 dark:bg-black/70 backdrop-blur-sm transition-opacity duration-200 animate-fade-in"
        >
          {/* Modal Card */}
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-2xl shadow-zinc-950/20 dark:shadow-black/50 text-zinc-900 dark:text-zinc-100 max-h-[90vh] overflow-y-auto relative">
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X className="h-4 w-4" />
            </button>

            {isSuccess ? (
              <div className="px-6 py-12 sm:px-8 text-center animate-scale-up">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-8 ring-emerald-50 dark:ring-emerald-500/5">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3
                  id="feedback-modal-title"
                  className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
                >
                  Thank you!
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
                  Your feedback helps us make BrightMinds even better.
                </p>
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-medium shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                  >
                    Back to Page
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Header */}
                <div className="px-6 pt-6 pb-4 border-b border-zinc-100 dark:border-zinc-800/80 pr-14">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20">
                      <ChatBubbleLeftRightIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2
                        id="feedback-modal-title"
                        className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
                      >
                        Help Us Improve
                      </h2>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        Found a bug? Have an idea? We&apos;d love to hear it.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">
                  {/* Category Selector */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
                      Category
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {CATEGORY_OPTIONS.map((cat) => {
                        const Icon = cat.icon;
                        const isSelected = type === cat.id;

                        return (
                          <button
                            key={cat.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setType(cat.id)}
                            className={`flex sm:flex-col items-center sm:items-start gap-3 sm:gap-1.5 p-3 rounded-xl border text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                              isSelected
                                ? cat.activeStyles
                                : "border-zinc-200 bg-zinc-50/50 text-zinc-700 hover:bg-zinc-100/80 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-300 dark:hover:bg-zinc-800/60 dark:hover:border-zinc-700"
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                isSelected
                                  ? cat.iconActiveStyles
                                  : "text-zinc-400 dark:text-zinc-500"
                              }`}
                            />
                            <div>
                              <div className="text-sm font-semibold leading-tight">
                                {cat.label}
                              </div>
                              <div className="text-xs opacity-75 mt-0.5">
                                {cat.description}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message Input */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="message"
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                      >
                        Your Message
                      </label>
                      <span
                        className={`text-xs tabular-nums ${
                          message.length > MAX_MESSAGE_LENGTH * 0.9
                            ? "text-amber-600 dark:text-amber-400 font-medium"
                            : "text-zinc-400 dark:text-zinc-500"
                        }`}
                      >
                        {message.length} / {MAX_MESSAGE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="message"
                      rows={5}
                      required
                      minLength={MIN_MESSAGE_LENGTH}
                      maxLength={MAX_MESSAGE_LENGTH}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        type === "bug"
                          ? "Describe what went wrong and how to reproduce it..."
                          : type === "suggestion"
                            ? "What features or changes would you like to see?"
                            : "Share your thoughts, experiences, or ideas..."
                      }
                      className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:bg-white dark:focus:bg-zinc-950 focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 dark:focus:border-blue-500 transition-all resize-none"
                    />
                  </div>

                  {/* Error Banner */}
                  {isError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-sm"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                      <span>{errorMessage}</span>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 bg-zinc-50/70 dark:bg-zinc-950/40 border-t border-zinc-100 dark:border-zinc-800/80 rounded-b-2xl flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || !isMessageValid}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-all text-sm font-semibold shadow-sm shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600 min-w-[120px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
