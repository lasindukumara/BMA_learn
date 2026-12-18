"use client";
import React, { useState, useEffect } from "react";
import * as QuizUI from "./QuizTypes";
import { MOCK_QUIZ_DATA } from "../lib/data";

export default function QuizPage() {
  const quiz = MOCK_QUIZ_DATA;
  const isLoading = false;
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [score, setScore] = useState<{
    correct: number;
    totalPoints: number;
  } | null>(null);
  const [flaggedQuestions, setFlaggedQuestions] = useState<
    Record<string, boolean>
  >({});
  const [showSubmitWarning, setShowSubmitWarning] = useState<boolean>(false);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (quiz?.timeLimitMinutes) setTimeLeft(quiz.timeLimitMinutes * 60);
  }, [quiz]);

  useEffect(() => {
    if (timeLeft <= 0 || quizCompleted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, quizCompleted]);

  // Security Hooks
  const handleSecurityBreach = (e: React.SyntheticEvent) => e.preventDefault();
  const handleKeyboardIntercept = (e: React.KeyboardEvent) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      ["c", "x", "u", "p", "s"].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
    }
  };

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;

  // FIX S1854: Removed unused "progressPercentage" local variable declaration mapping

  const unansweredQuestions = quiz.questions.filter(
    (q: QuizUI.Question) =>
      !selectedAnswers[q.id] || selectedAnswers[q.id].trim() === "",
  );

  const handleValueChange = (value: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  const handleSubmitQuiz = async () => {
    if (unansweredQuestions.length > 0 && !showSubmitWarning) {
      setShowSubmitWarning(true);
      return;
    }
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      let correct = 0;
      if (selectedAnswers["q1"] === "b") correct++;
      if (selectedAnswers["q2"] === "a,c,d") correct++;
      if (selectedAnswers["q3"]?.toLowerCase().trim() === "caching") correct++;
      if (selectedAnswers["q4"] === "p1:m3,p2:m2,p3:m1") correct++;
      if (selectedAnswers["q5"]?.replace(/\s+/g, "").includes("double=x=>"))
        correct++;
      if (selectedAnswers["q6"]?.toLowerCase() === "file-system||server-side")
        correct++;
      if (selectedAnswers["q7"] === "s1,s2,s4,s3") correct++;
      if (selectedAnswers["q8"] === "r1:T,r2:F") correct++;
      if (selectedAnswers["q9"] === "c5") correct++;
      if (selectedAnswers["q10"] && selectedAnswers["q10"].length > 20)
        correct++;

      setScore({ correct, totalPoints: correct * 19 });
      setQuizCompleted(true);
    }, 1000);
  };

  if (quizCompleted && score) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div
          className="w-full max-w-lg bg-white border border-slate-200 p-8 text-center select-none"
          onContextMenu={handleSecurityBreach}
        >
          <div className="inline-flex items-center justify-center h-12 w-12 bg-slate-950 text-white font-mono text-xl mb-4">
            ✓
          </div>
          <h2 className="text-xl font-bold tracking-wider text-slate-900 uppercase">
            Assessment Process Complete
          </h2>
          <div className="my-8 border-y border-slate-200 py-6">
            <span className="text-xs font-bold text-slate-400 tracking-wider uppercase block">
              System Inventory Accuracy
            </span>
            <div className="text-5xl font-light text-slate-900 mt-2 font-mono">
              {Math.round((score.correct / quiz.questions.length) * 100)}%
            </div>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full py-3 bg-slate-950 text-white text-xs font-bold tracking-widest uppercase hover:bg-slate-900 transition-colors"
          >
            Restart Evaluation
          </button>
        </div>
      </div>
    );
  }

  // FIX S3358: Extracted nested navigation background ternary matrix out into clean independent variables
  const getSidebarClassName = (qId: string, idx: number) => {
    if (idx === currentQuestionIndex)
      return "bg-slate-950 text-white border-slate-950";
    if (selectedAnswers[qId]) return "bg-white text-slate-900 border-slate-300";
    return "bg-transparent text-slate-400 border-slate-200";
  };

  return (
    <div
      onCopy={handleSecurityBreach}
      onCut={handleSecurityBreach}
      onContextMenu={handleSecurityBreach}
      onDragStart={handleSecurityBreach}
      onKeyDown={handleKeyboardIntercept}
      className="min-h-screen bg-white text-slate-900 flex flex-col antialiased select-none"
    >
      <header className="w-full border-b border-slate-200 bg-white h-16 flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-4 truncate">
          <span className="bg-slate-100 text-slate-700 text-xs font-mono font-bold px-2 py-0.5 uppercase shrink-0">
            Security Layer Matrix V2
          </span>
          <h1 className="text-sm font-bold uppercase tracking-wider text-slate-900 truncate">
            {quiz.title}
          </h1>
        </div>
        <div className="flex items-center gap-6 shrink-0 ml-4">
          <div
            className={`font-mono text-base font-bold px-3 py-1 border ${timeLeft < 60 ? "bg-red-50 text-red-600 border-red-200 animate-pulse" : "bg-slate-50 text-slate-800 border-slate-200"}`}
          >
            {Math.floor(timeLeft / 60)}:
            {(timeLeft % 60).toString().padStart(2, "0")}
          </div>
        </div>
      </header>

      <div className="flex-1 w-full flex flex-col lg:flex-row min-h-0">
        <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/50 p-6 flex flex-col overflow-y-auto shrink-0">
          <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-4 gap-1.5">
            {quiz.questions.map((q: QuizUI.Question, idx: number) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentQuestionIndex(idx);
                  setShowSubmitWarning(false);
                }}
                className={`h-11 font-mono text-xs font-bold border relative cursor-pointer ${getSidebarClassName(q.id, idx)}`}
              >
                {String(idx + 1).padStart(2, "0")}
                {flaggedQuestions[q.id] && (
                  <span className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-amber-500" />
                )}
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1 bg-white p-6 md:p-12 overflow-y-auto flex flex-col min-h-0">
          <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-between">
            {!showSubmitWarning ? (
              <div className="flex-1 flex flex-col justify-center py-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-8">
                  <span className="text-xs font-bold tracking-widest text-slate-400 uppercase">
                    Question Type:{" "}
                    <span className="text-slate-900 font-mono font-black">
                      {currentQuestion.type}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFlaggedQuestions((p) => ({
                        ...p,
                        [currentQuestion.id]: !p[currentQuestion.id],
                      }))
                    }
                    className="text-xs font-bold tracking-wider uppercase border px-3 py-1 bg-white text-slate-400 border-slate-200 hover:text-slate-900"
                  >
                    {flaggedQuestions[currentQuestion.id]
                      ? "★ Flagged"
                      : "☆ Flag Item"}
                  </button>
                </div>

                {/* <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 leading-snug mb-10">
                  {currentQuestion.text}
                </h2> */}

                {/* FIX S6770: Updated dynamic router components to use PascalCase namespace prefix */}
                <div className="mb-12">
                  {currentQuestion.type === "single-choice" && (
                    <QuizUI.SingleChoiceView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "multi-choice" && (
                    <QuizUI.MultiChoiceView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "fill-blank" && (
                    <QuizUI.FillBlankView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "matching" && (
                    <QuizUI.MatchingView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "code-block" && (
                    <QuizUI.CodeBlockView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "cloze-text" && (
                    <QuizUI.ClozeTextView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "sequencing" && (
                    <QuizUI.SequencingView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "boolean-matrix" && (
                    <QuizUI.BooleanMatrixView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "hotspot-grid" && (
                    <QuizUI.HotspotGridView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                  {currentQuestion.type === "essay-long" && (
                    <QuizUI.EssayLongView
                      question={currentQuestion}
                      currentValue={selectedAnswers[currentQuestion.id] || ""}
                      onChange={handleValueChange}
                    />
                  )}
                </div>

                <div className="flex justify-between items-center pt-6 border-t border-slate-100 mt-auto">
                  <button
                    type="button"
                    onClick={() =>
                      currentQuestionIndex > 0 &&
                      setCurrentQuestionIndex((p) => p - 1)
                    }
                    disabled={currentQuestionIndex === 0}
                    className="px-5 py-2 border border-slate-300  font-bold text-xs tracking-wider uppercase disabled:opacity-30"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      isLastQuestion
                        ? setShowSubmitWarning(true)
                        : setCurrentQuestionIndex((p) => p + 1)
                    }
                    className="px-6 py-2.5 border bg-slate-955 text-slate-600 border-slate-300 font-bold text-xs tracking-widest uppercase hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                  >
                    {isLastQuestion ? "Review Matrix" : "Proceed"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center max-w-3xl mx-auto py-4 w-full">
                <div className="border border-slate-950 p-8 bg-white">
                  <h2 className="text-xl font-bold tracking-wider uppercase text-slate-900 mb-2">
                    Review Summary
                  </h2>
                  {unansweredQuestions.length > 0 ? (
                    <div className="mb-6">
                      <div className="bg-red-50 text-red-700 p-4 font-mono text-xs font-bold tracking-wide border border-red-200 mb-4">
                        Warning: {unansweredQuestions.length} slots left
                        unpopulated.
                      </div>
                      <div className="border border-slate-200 divide-y divide-slate-100 max-h-64 overflow-y-auto">
                        {/* FIX S6848 & S1082: Replaced the non-native custom div click elements with accessible button structures */}
                        {quiz.questions.map(
                          (q: QuizUI.Question, idx: number) =>
                            unansweredQuestions.some(
                              (uq: QuizUI.Question) => uq.id === q.id,
                            ) && (
                              <button
                                key={q.id}
                                type="button"
                                onClick={() => {
                                  setCurrentQuestionIndex(idx);
                                  setShowSubmitWarning(false);
                                }}
                                className="w-full text-left flex items-center justify-between p-3 hover:bg-slate-50 border-0 bg-transparent transition-colors cursor-pointer focus:outline-none focus:bg-slate-50"
                              >
                                <span className="text-xs font-medium text-slate-700 truncate pr-4">
                                  <span className="font-mono font-bold text-slate-400 mr-2">
                                    [{String(idx + 1).padStart(2, "0")}]
                                  </span>{" "}
                                  {q.text}
                                </span>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                                  Fix →
                                </span>
                              </button>
                            ),
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-900 text-white p-4 font-mono text-xs font-bold tracking-wide mb-6">
                      ✓ All items filled cleanly.
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row justify-end items-center gap-3 pt-6 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowSubmitWarning(false)}
                      className="w-full sm:w-auto px-5 py-2 border border-slate-300 text-slate-600 font-bold text-xs tracking-wider uppercase"
                    >
                      Return
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={isSubmitting}
                      className="w-full sm:w-auto px-6 py-2.5 bg-slate-950 text-white font-bold text-xs tracking-widest uppercase"
                    >
                      {isSubmitting ? "Finalizing..." : "Submit Final Answers"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
