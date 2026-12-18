"use client";

import React, { useState, useRef } from "react";
import { useSendFeedbackMutation } from "@/redux/features/Feedback/FeedbackApi";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/solid";

export default function FeedbackModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<"bug" | "suggestion" | "feedback">("feedback");
  const [message, setMessage] = useState("");

  // --- Vertical Edge-Drag State (null = default 75% down the right edge) ---
  const [yPos, setYPos] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const didDragRef = useRef(false);

  const [sendFeedback, { isLoading, isSuccess, isError, reset }] = useSendFeedbackMutation();

  const clampY = (clientY: number, offsetY: number) => {
    const buttonHeight = buttonRef.current?.offsetHeight ?? 44;
    return Math.max(16, Math.min(clientY - offsetY, window.innerHeight - buttonHeight - 16));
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
    if (!message.trim()) return;

    try {
      await sendFeedback({ type, message }).unwrap();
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
        className={`group fixed right-0 z-40 flex items-center rounded-l-full rounded-r-none border border-r-0 border-blue-400/30 bg-blue-700 hover:bg-blue-600 text-white font-medium pl-3.5 pr-3 py-3 shadow-lg transition-colors select-none touch-none ${
          isDragging ? "cursor-grabbing bg-blue-600" : "cursor-pointer"
        }`}
      >
        <ChatBubbleLeftRightIcon className="h-5 w-5 shrink-0 pointer-events-none" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 ease-out group-hover:max-w-[130px] group-hover:ml-2 group-hover:opacity-100 text-sm pointer-events-none">
          Share Feedback
        </span>
      </button>

      {/* Full Screen Overlay Container */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/40 transition-all duration-300 animate-fade-in">
          {/* Glassmorphism Card */}
          <div className="w-full max-w-2xl bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl p-6 relative text-slate-800 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors text-xl p-2"
              aria-label="Close modal"
            >
              ✕
            </button>

            {isSuccess ? (
              <div className="text-center py-12 animate-scale-up">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-2xl font-bold mb-2">Thank you!</h3>
                <p className="text-slate-300 mb-6">
                  Your feedback helps us make BrightMinds even better.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                >
                  Back to Page
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Help Us Improve</h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Found a bug? Have an idea? We&apos;d love to hear it.
                  </p>
                </div>

                {/* Category Selector */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-300">Category</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["bug", "suggestion", "feedback"] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setType(cat)}
                        className={`py-3 px-4 rounded-xl border capitalize text-sm font-semibold transition-all ${
                          type === cat
                            ? "bg-blue-600/30 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                            : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                        }`}
                      >
                        {cat === "feedback" ? "General" : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message Input */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2 text-slate-300">
                    Your Message
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      type === "bug"
                        ? "Describe what went wrong and how to reproduce it..."
                        : type === "suggestion"
                        ? "What features or changes would you like to see?"
                        : "Share your thoughts, experiences, or ideas..."
                    }
                    className="w-full rounded-xl bg-white/5 border border-white/10 p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none"
                  />
                </div>

                {/* Error Banner */}
                {isError && (
                  <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                    Something went wrong. Please try again.
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || !message.trim()}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-colors text-sm font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]"
                  >
                    {isLoading ? "Submitting..." : "Submit"}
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