"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { HiMinus, HiPlus } from "react-icons/hi";
import {
  AiOutlineDelete,
  AiOutlinePlus,
  AiOutlineSave,
  AiOutlineUndo,
  AiOutlineQuestionCircle,
  AiOutlineArrowUp,
  AiOutlineArrowDown,
} from "react-icons/ai";
import {
  useEditLayoutMutation,
  useGetHeroDataQuery,
} from "../../../../redux/features/layout/layout";
import Loader from "../../Loader/Loader";

interface FaqItem {
  clientId: string;
  _id?: string;
  question: string;
  answer: string;
}

const createClientId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const EditFaq: FC = () => {
  const { data, isLoading, refetch } = useGetHeroDataQuery("FAQ", {
    refetchOnMountOrArgChange: true,
  });

  const [editLayout, { isLoading: isSaving }] = useEditLayoutMutation();

  const [questions, setQuestions] = useState<FaqItem[]>([]);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  // Sync fetched FAQs into local state with stable client IDs
  useEffect(() => {
    const serverFaqs = data?.layout?.faq;
    if (Array.isArray(serverFaqs)) {
      const mapped = serverFaqs.map(
        (item: { _id?: string; question?: string; answer?: string }) => ({
          clientId: item._id || createClientId(),
          _id: item._id,
          question: item.question || "",
          answer: item.answer || "",
        })
      );
      setQuestions(mapped);
    }
  }, [data]);

  // Compare normalized question/answer pairs against server state
  const hasChanges = useMemo(() => {
    const serverFaqs: { question?: string; answer?: string }[] =
      data?.layout?.faq || [];
    if (serverFaqs.length !== questions.length) return true;

    return serverFaqs.some(
      (item, idx) =>
        (item.question || "").trim() !== questions[idx].question.trim() ||
        (item.answer || "").trim() !== questions[idx].answer.trim()
    );
  }, [data, questions]);

  const hasEmptyFields = useMemo(
    () =>
      questions.some(
        (q) => q.question.trim() === "" || q.answer.trim() === ""
      ),
    [questions]
  );

  const canSave = hasChanges && !hasEmptyFields && !isSaving;

  const allExpanded =
    questions.length > 0 &&
    questions.every((q) => Boolean(expandedMap[q.clientId]));

  // Accordion controls (isolated from FAQ payload data)
  const toggleQuestion = (clientId: string) => {
    setExpandedMap((prev) => ({ ...prev, [clientId]: !prev[clientId] }));
  };

  const toggleAllExpanded = () => {
    const next: Record<string, boolean> = {};
    questions.forEach((q) => {
      next[q.clientId] = !allExpanded;
    });
    setExpandedMap(next);
  };

  // Field update handlers
  const handleFieldChange = (
    clientId: string,
    field: "question" | "answer",
    value: string
  ) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.clientId === clientId ? { ...q, [field]: value } : q
      )
    );
  };

  // Add a new FAQ and auto-expand it
  const handleAddFaq = () => {
    const newId = createClientId();
    setQuestions((prev) => [
      ...prev,
      { clientId: newId, question: "", answer: "" },
    ]);
    setExpandedMap((prev) => ({ ...prev, [newId]: true }));
  };

  // Delete FAQ
  const handleDeleteFaq = (clientId: string) => {
    setQuestions((prev) => prev.filter((q) => q.clientId !== clientId));
    setExpandedMap((prev) => {
      const next = { ...prev };
      delete next[clientId];
      return next;
    });
  };

  // Reorder FAQ up or down
  const handleMoveFaq = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;

    setQuestions((prev) => {
      const updated = [...prev];
      [updated[index], updated[target]] = [updated[target], updated[index]];
      return updated;
    });
  };

  // Discard unsaved edits
  const handleReset = () => {
    const serverFaqs = data?.layout?.faq || [];
    setQuestions(
      serverFaqs.map(
        (item: { _id?: string; question?: string; answer?: string }) => ({
          clientId: item._id || createClientId(),
          _id: item._id,
          question: item.question || "",
          answer: item.answer || "",
        })
      )
    );
  };

  // Persist changes to API
  const handleSave = async () => {
    if (!canSave) return;

    const payload = questions.map(({ _id, question, answer }) =>
      _id
        ? { _id, question: question.trim(), answer: answer.trim() }
        : { question: question.trim(), answer: answer.trim() }
    );

    try {
      await editLayout({
        type: "FAQ",
        faq: payload,
      }).unwrap();
      toast.success("FAQ updated successfully");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update FAQ.");
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                FAQ Editor
              </h1>
              {hasChanges && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Unsaved changes
                </span>
              )}
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              Create, edit, and reorder frequently asked questions displayed on
              your storefront.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {questions.length > 0 && (
              <button
                type="button"
                onClick={toggleAllExpanded}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                {allExpanded ? "Collapse All" : "Expand All"}
              </button>
            )}

            {hasChanges && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <AiOutlineUndo size={16} />
                Discard
              </button>
            )}

            <button
              type="button"
              disabled={!canSave}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm cursor-pointer"
            >
              <AiOutlineSave size={16} />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Empty State vs FAQ Cards */}
        {questions.length === 0 ? (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 py-16 px-4 text-center shadow-sm">
            <div className="h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center text-neutral-400 mx-auto mb-3">
              <AiOutlineQuestionCircle size={26} />
            </div>
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              No FAQs yet
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-5">
              Start by adding your first frequently asked question.
            </p>
            <button
              type="button"
              onClick={handleAddFaq}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white transition-colors cursor-pointer"
            >
              <AiOutlinePlus size={16} />
              Add First Question
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, index) => {
              const isExpanded = Boolean(expandedMap[q.clientId]);
              const isQuestionEmpty = q.question.trim() === "";
              const isAnswerEmpty = q.answer.trim() === "";
              const isIncomplete = isQuestionEmpty || isAnswerEmpty;

              return (
                <div
                  key={q.clientId}
                  className={`rounded-xl border bg-white dark:bg-neutral-950 shadow-sm overflow-hidden transition-colors ${
                    isIncomplete
                      ? "border-amber-300 dark:border-amber-800/70"
                      : "border-neutral-200 dark:border-neutral-800"
                  }`}
                >
                  {/* Question Header Row */}
                  <div className="flex items-start sm:items-center gap-3 p-4">
                    <span className="h-7 w-7 mt-1.5 sm:mt-0 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 flex items-center justify-center text-xs font-mono font-semibold shrink-0 select-none">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) =>
                          handleFieldChange(
                            q.clientId,
                            "question",
                            e.target.value
                          )
                        }
                        placeholder="Enter question..."
                        className="w-full px-3 py-2 text-sm font-medium rounded-lg border border-transparent hover:border-neutral-200 dark:hover:border-neutral-800 focus:border-[#37a39a] focus:ring-2 focus:ring-[#37a39a]/25 bg-transparent focus:bg-white dark:focus:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 outline-none transition-colors"
                      />
                      {!isExpanded && isIncomplete && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 px-3 mt-0.5">
                          {isQuestionEmpty && isAnswerEmpty
                            ? "Question and answer required"
                            : isQuestionEmpty
                            ? "Question required"
                            : "Answer required — expand to fill"}
                        </p>
                      )}
                    </div>

                    {/* Card Action Controls */}
                    <div className="flex items-center gap-1 shrink-0 pt-1 sm:pt-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveFaq(index, -1)}
                        title="Move up"
                        aria-label={`Move question ${index + 1} up`}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                      >
                        <AiOutlineArrowUp size={15} />
                      </button>

                      <button
                        type="button"
                        disabled={index === questions.length - 1}
                        onClick={() => handleMoveFaq(index, 1)}
                        title="Move down"
                        aria-label={`Move question ${index + 1} down`}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                      >
                        <AiOutlineArrowDown size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(q.clientId)}
                        title="Delete question"
                        aria-label={`Delete question ${index + 1}`}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                      >
                        <AiOutlineDelete size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleQuestion(q.clientId)}
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? "Collapse answer" : "Expand answer"}
                        className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer ml-1"
                      >
                        {isExpanded ? (
                          <HiMinus className="w-4 h-4" />
                        ) : (
                          <HiPlus className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Answer Panel */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/60 dark:bg-neutral-900/40">
                      <label className="block text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1.5">
                        Answer
                      </label>
                      <textarea
                        rows={3}
                        value={q.answer}
                        onChange={(e) =>
                          handleFieldChange(q.clientId, "answer", e.target.value)
                        }
                        placeholder="Write a clear, helpful answer..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a] focus:border-transparent resize-y transition-colors"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add New Question Button */}
            <button
              type="button"
              onClick={handleAddFaq}
              className="w-full py-3.5 rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-[#37a39a] bg-white/60 dark:bg-neutral-950/60 text-neutral-600 dark:text-neutral-400 hover:text-[#37a39a] flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer"
            >
              <AiOutlinePlus size={17} />
              Add New Question
            </button>

            {/* Footer Status Bar */}
            <div className="flex items-center justify-between px-1 pt-1 text-xs text-neutral-500 dark:text-neutral-400">
              <span>
                {questions.length}{" "}
                {questions.length === 1 ? "question" : "questions"} total
              </span>
              <span>
                {hasEmptyFields
                  ? "Complete all questions and answers before saving"
                  : hasChanges
                  ? "Ready to save"
                  : "All changes saved"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditFaq;