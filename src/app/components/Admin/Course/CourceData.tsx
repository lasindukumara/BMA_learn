"use client";

import React, { FC, useState } from "react";
import toast from "react-hot-toast";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineArrowLeft,
  AiOutlineArrowRight,
  AiOutlineCheckCircle,
  AiOutlineBook,
} from "react-icons/ai";

type Props = {
  benefits: { title: string }[];
  setBenefits: (benefits: { title: string }[]) => void;
  prerequisites: { title: string }[];
  setPrerequisites: (prerequisites: { title: string }[]) => void;
  active: number;
  setActive: (active: number) => void;
};

const CourseData: FC<Props> = ({
  benefits,
  setBenefits,
  prerequisites,
  setPrerequisites,
  active,
  setActive,
}) => {
  const [showValidation, setShowValidation] = useState(false);

  // Immutable Benefit handlers
  const handleBenefitChange = (index: number, value: string) => {
    setBenefits(
      benefits.map((item, i) =>
        i === index ? { ...item, title: value } : item
      )
    );
  };

  const handleAddBenefit = () => {
    setBenefits([...benefits, { title: "" }]);
  };

  const handleRemoveBenefit = (index: number) => {
    if (benefits.length <= 1) return;
    setBenefits(benefits.filter((_, i) => i !== index));
  };

  // Immutable Prerequisite handlers
  const handlePrerequisiteChange = (index: number, value: string) => {
    setPrerequisites(
      prerequisites.map((item, i) =>
        i === index ? { ...item, title: value } : item
      )
    );
  };

  const handleAddPrerequisite = () => {
    setPrerequisites([...prerequisites, { title: "" }]);
  };

  const handleRemovePrerequisite = (index: number) => {
    if (prerequisites.length <= 1) return;
    setPrerequisites(prerequisites.filter((_, i) => i !== index));
  };

  // Navigation handlers
  const handlePrev = () => {
    setActive(active - 1);
  };

  const handleNext = () => {
    const allBenefitsFilled =
      benefits.length > 0 && benefits.every((b) => b.title.trim() !== "");
    const allPrerequisitesFilled =
      prerequisites.length > 0 &&
      prerequisites.every((p) => p.title.trim() !== "");

    if (allBenefitsFilled && allPrerequisitesFilled) {
      setShowValidation(false);
      setActive(active + 1);
    } else {
      setShowValidation(true);
      toast.error("Please fill all fields before proceeding to the next step!");
    }
  };

  const getInputClass = (isInvalid: boolean) =>
    `w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 transition-colors ${
      isInvalid
        ? "border-red-400 dark:border-red-600 focus:ring-red-500"
        : "border-neutral-300 dark:border-neutral-700 focus:ring-[#37a39a] focus:border-transparent"
    }`;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Course Benefits & Prerequisites
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
          Outline the key outcomes students will achieve and what they should
          know before enrolling.
        </p>
      </div>

      <div className="space-y-6">
        {/* Section 1: Benefits */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-[#37a39a] flex items-center justify-center shrink-0 mt-0.5">
                <AiOutlineCheckCircle size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                  Student Benefits
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  What are the benefits for students in this course?
                </p>
              </div>
            </div>

            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 shrink-0">
              {benefits.length} {benefits.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="space-y-3">
            {benefits.map((benefit, index) => {
              const isInvalid = showValidation && benefit.title.trim() === "";
              return (
                <div key={index} className="flex items-start gap-2.5">
                  <span className="w-7 pt-2.5 text-xs font-mono text-neutral-400 dark:text-neutral-500 select-none shrink-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="flex-1">
                    <input
                      type="text"
                      name={`benefit-${index}`}
                      placeholder="e.g. You will be able to build a full-stack LMS platform..."
                      value={benefit.title}
                      onChange={(e) =>
                        handleBenefitChange(index, e.target.value)
                      }
                      className={getInputClass(isInvalid)}
                    />
                    {isInvalid && (
                      <p className="text-xs text-red-500 mt-1">
                        Benefit cannot be empty.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={benefits.length <= 1}
                    onClick={() => handleRemoveBenefit(index)}
                    title="Remove benefit"
                    aria-label={`Remove benefit ${index + 1}`}
                    className="p-2.5 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
                  >
                    <AiOutlineDelete size={18} />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleAddBenefit}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-[#37a39a] hover:text-[#37a39a] dark:hover:border-[#37a39a] dark:hover:text-[#37a39a] transition-colors cursor-pointer"
          >
            <AiOutlinePlus size={15} />
            Add Another Benefit
          </button>
        </div>

        {/* Section 2: Prerequisites */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-[#4d62d9] flex items-center justify-center shrink-0 mt-0.5">
                <AiOutlineBook size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                  Prerequisites
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  What are the prerequisites for starting this course?
                </p>
              </div>
            </div>

            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 shrink-0">
              {prerequisites.length}{" "}
              {prerequisites.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="space-y-3">
            {prerequisites.map((prerequisite, index) => {
              const isInvalid =
                showValidation && prerequisite.title.trim() === "";
              return (
                <div key={index} className="flex items-start gap-2.5">
                  <span className="w-7 pt-2.5 text-xs font-mono text-neutral-400 dark:text-neutral-500 select-none shrink-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="flex-1">
                    <input
                      type="text"
                      name={`prerequisite-${index}`}
                      placeholder="e.g. Basic knowledge of JavaScript and React..."
                      value={prerequisite.title}
                      onChange={(e) =>
                        handlePrerequisiteChange(index, e.target.value)
                      }
                      className={getInputClass(isInvalid)}
                    />
                    {isInvalid && (
                      <p className="text-xs text-red-500 mt-1">
                        Prerequisite cannot be empty.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={prerequisites.length <= 1}
                    onClick={() => handleRemovePrerequisite(index)}
                    title="Remove prerequisite"
                    aria-label={`Remove prerequisite ${index + 1}`}
                    className="p-2.5 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
                  >
                    <AiOutlineDelete size={18} />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleAddPrerequisite}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-[#37a39a] hover:text-[#37a39a] dark:hover:border-[#37a39a] dark:hover:text-[#37a39a] transition-colors cursor-pointer"
          >
            <AiOutlinePlus size={15} />
            Add Another Prerequisite
          </button>
        </div>

        {/* Navigation Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handlePrev}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <AiOutlineArrowLeft size={16} />
            Previous
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white transition-colors shadow-sm cursor-pointer"
          >
            Next Step
            <AiOutlineArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseData;