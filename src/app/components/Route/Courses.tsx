"use client";

import React from "react";
import Link from "next/link";
import { useGetUsersAllCoursesQuery } from "../../../redux/features/courses/coursesApi";
import CourseCard from "../Course/CourseCard";
import Loader from "../Loader/Loader";

const Courses = () => {
  const { data, isLoading } = useGetUsersAllCoursesQuery({});
  const courses = data?.courses || [];

  return (
    <section className="w-full py-20 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block px-4 py-1.5 mb-4 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full">
            Featured Programs
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Expand Your Career{" "}
            <span className="text-blue-600 dark:text-blue-400">
              Opportunity
            </span>{" "}
            With Our Courses
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Learn practical, industry-ready skills from experienced lecturers at
            your own pace.
          </p>
        </div>

        {/* Courses Content */}
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader />
          </div>
        ) : courses.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-6 lg:gap-8">
            {courses.map((item: any, index: number) => (
              <div
                key={item._id || index}
                className="w-full sm:w-[300px] lg:w-[320px]"
              >
                <CourseCard item={item} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-slate-500 dark:text-slate-400 py-10">
            No courses available right now. Check back soon!
          </p>
        )}

        {/* Bottom CTA */}
        {courses.length > 0 && (
          <div className="mt-14 text-center">
            <Link
              href="/Courses"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-slate-900 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
            >
              View All Courses →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default Courses;