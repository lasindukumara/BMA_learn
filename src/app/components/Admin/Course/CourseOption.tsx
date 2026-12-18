"use client";

import React, { FC } from "react";
import { IoMdCheckmark } from "react-icons/io";

type Props = {
  active: number;
  setActive: (active: number) => void;
};

interface StepOption {
  title: string;
  subtitle: string;
}

const OPTIONS: StepOption[] = [
  {
    title: "Course Information",
    subtitle: "Title, pricing & thumbnail",
  },
  {
    title: "Course Options",
    subtitle: "Benefits & prerequisites",
  },
  {
    title: "Course Content",
    subtitle: "Sections, videos & links",
  },
  {
    title: "Course Preview",
    subtitle: "Review & publish",
  },
];

const CourseOptions: FC<Props> = ({ active, setActive }) => {
  return (
    <nav aria-label="Course creation steps" className="w-full">
      <ol className="flex flex-col">
        {OPTIONS.map((option, index) => {
          const isCompleted = index < active;
          const isCurrent = index === active;
          const isLast = index === OPTIONS.length - 1;

          return (
            <li key={option.title} className="relative flex">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={isCurrent ? "step" : undefined}
                className={`group w-full flex items-stretch text-left rounded-lg transition-colors cursor-pointer ${
                  isCurrent
                    ? "bg-teal-50/70 dark:bg-teal-950/30"
                    : "hover:bg-neutral-50 dark:hover:bg-neutral-900/60"
                } px-2.5 pt-2.5 ${isLast ? "pb-2.5" : "pb-0"}`}
              >
                {/* Left Step Indicator & Connector Line */}
                <div className="flex flex-col items-center mr-3.5 shrink-0">
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                      isCompleted
                        ? "bg-[#37a39a] text-white"
                        : isCurrent
                        ? "bg-[#37a39a] text-white ring-4 ring-[#37a39a]/20"
                        : "border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-500 dark:text-neutral-400 group-hover:border-[#37a39a]/60"
                    }`}
                  >
                    {isCompleted ? (
                      <IoMdCheckmark size={17} />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>

                  {/* Vertical Connector Line */}
                  {!isLast && (
                    <div
                      className={`w-0.5 flex-1 min-h-[28px] my-1 rounded-full transition-colors ${
                        isCompleted
                          ? "bg-[#37a39a]"
                          : "bg-neutral-200 dark:bg-neutral-800"
                      }`}
                    />
                  )}
                </div>

                {/* Right Text Block */}
                <div className={`min-w-0 pt-0.5 ${isLast ? "" : "pb-5"}`}>
                  <p
                    className={`text-sm font-semibold leading-tight transition-colors ${
                      isCurrent
                        ? "text-[#37a39a]"
                        : isCompleted
                        ? "text-neutral-900 dark:text-neutral-100"
                        : "text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200"
                    }`}
                  >
                    {option.title}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                    {option.subtitle}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default CourseOptions;