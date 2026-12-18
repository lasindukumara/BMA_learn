"use client";

import React, { useState } from "react";
import { HiMinus, HiPlus } from "react-icons/hi";
import { useGetHeroDataQuery } from "@/redux/features/layout/layout";
import Loader from "../Loader/Loader";

interface FaqItem {
  _id: string;
  question: string;
  answer: string;
}

const Faq = () => {
  const { data, isLoading } = useGetHeroDataQuery("FAQ");
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);

  const questions: FaqItem[] = data?.layout?.faq || [];

  const toggleQuestion = (id: string) => {
    setActiveQuestion((prev) => (prev === id ? null : id));
  };

  return (
    <section className="w-full py-20 bg-white dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-4 py-1.5 mb-4 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full">
            Got Questions?
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Frequently Asked{" "}
            <span className="text-blue-600 dark:text-blue-400">Questions</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Everything you need to know about our courses, certificates, and
            learning platform.
          </p>
        </div>

        {/* FAQ List */}
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader />
          </div>
        ) : questions.length > 0 ? (
          <dl className="space-y-4">
            {questions.map((q) => {
              const isOpen = activeQuestion === q._id;

              return (
                <div
                  key={q._id}
                  className={`rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? "bg-slate-50 dark:bg-slate-900/80 border-blue-600/40 shadow-sm"
                      : "bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <dt>
                    <button
                      type="button"
                      onClick={() => toggleQuestion(q._id)}
                      aria-expanded={isOpen}
                      className="flex items-center justify-between w-full px-6 py-5 text-left focus:outline-none"
                    >
                      <span className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white pr-4">
                        {q.question}
                      </span>
                      <span
                        className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                          isOpen
                            ? "bg-slate-900 dark:bg-blue-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {isOpen ? (
                          <HiMinus className="h-4 w-4" />
                        ) : (
                          <HiPlus className="h-4 w-4" />
                        )}
                      </span>
                    </button>
                  </dt>

                  {isOpen && (
                    <dd className="px-6 pb-5 pt-1">
                      <p className="text-sm sm:text-base font-Poppins text-slate-600 dark:text-slate-300 leading-relaxed">
                        {q.answer}
                      </p>
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        ) : (
          <p className="text-center text-slate-500 dark:text-slate-400 py-8">
            No FAQs available right now.
          </p>
        )}
      </div>
    </section>
  );
};

export default Faq;