"use client";

import React, { useState } from "react";
import Link from "next/link";
import {

  HiOutlineCode,
  HiOutlineBadgeCheck,
  HiOutlineTrendingUp,
} from "react-icons/hi";

import { FiCompass } from "react-icons/fi";
interface PathStep {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  milestone: string;
  icon: React.ReactNode;
}

const GROWTH_STEPS: PathStep[] = [
  {
    step: "01",
    title: "Find Your Direction",
    subtitle: "Week 1",
    description:
      "Choose a structured learning track tailored to your career goals—whether you are starting from scratch or switching fields.",
    milestone: "Personalized Roadmap",
    icon: <FiCompass className="w-6 h-6" />,
  },
  {
    step: "02",
    title: "Learn by Building",
    subtitle: "Months 1–3",
    description:
      "Master in-demand skills through bite-sized lessons, real-world projects, and direct feedback from industry lecturers.",
    milestone: "3+ Portfolio Projects",
    icon: <HiOutlineCode className="w-6 h-6" />,
  },
  {
    step: "03",
    title: "Prove Your Skills",
    subtitle: "Months 4–5",
    description:
      "Complete capstone challenges, earn verified certificates, and build a standout portfolio that recruiters actually notice.",
    milestone: "Verified Certification",
    icon: <HiOutlineBadgeCheck className="w-6 h-6" />,
  },
  {
    step: "04",
    title: "Launch & Level Up",
    subtitle: "Month 6 & Beyond",
    description:
      "Walk into interviews with confidence, land your dream role or promotion, and keep growing with lifetime community access.",
    milestone: "Career Transformation",
    icon: <HiOutlineTrendingUp className="w-6 h-6" />,
  },
];

const GrowthPath = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  return (
    <section className="w-full py-20 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 mb-4 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full">
            Your Journey With Us
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            How Your Life{" "}
            <span className="text-blue-600 dark:text-blue-400">
              Grows With Us
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            A clear, step-by-step path designed to take you from curious learner
            to confident professional.
          </p>
        </div>

        {/* Desktop Connecting Line + Steps Grid */}
        <div className="relative">
          {/* Horizontal Connector Line (Desktop Only) */}
          <div className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-0.5 bg-slate-200 dark:bg-slate-700 z-0">
            <div
              className="h-full bg-blue-600 dark:bg-blue-400 transition-all duration-500"
              style={{
                width: `${(activeStep / (GROWTH_STEPS.length - 1)) * 100}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 relative z-10">
            {GROWTH_STEPS.map((item, index) => {
              const isActive = index === activeStep;
              const isCompleted = index < activeStep;

              return (
                <div
                  key={item.step}
                  onMouseEnter={() => setActiveStep(index)}
                  onClick={() => setActiveStep(index)}
                  className={`group cursor-pointer relative rounded-2xl p-6 transition-all duration-300 border ${
                    isActive
                      ? "bg-white dark:bg-slate-800 border-blue-600/40 shadow-xl shadow-slate-900/5 -translate-y-1.5"
                      : "bg-white/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 hover:border-blue-400/50"
                  }`}
                >
                  {/* Step Icon & Number */}
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                        isActive || isCompleted
                          ? "bg-slate-900 dark:bg-blue-600 text-white shadow-md"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {item.icon}
                    </div>
                    <span className="text-3xl font-bold text-slate-200 dark:text-slate-700 group-hover:text-blue-600/25 transition-colors">
                      {item.step}
                    </span>
                  </div>

                  {/* Timeline Badge */}
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {item.subtitle}
                  </span>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2 mb-3">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    {item.description}
                  </p>

                  {/* Milestone Pill */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-700/80">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Outcome: {item.milestone}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center">
          <Link
            href="/Courses"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-slate-900 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
          >
            Start Step 01 Today →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default GrowthPath;