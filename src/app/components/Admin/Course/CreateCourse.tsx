"use client";
import React, { FC, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import CourseOptions from "./CourseOption";
import CourseInformation from "./CourseInformation";
import CourseData from "./CourceData";
import CourseContent from "./CourseContent";
import CoursePreview from "./CoursePreview";
import { useCreateCourseMutation } from "../../../../redux/features/courses/coursesApi";

interface CourseInfoState {
  name: string;
  description: string;
  categories: string;
  price: string | number;
  currency: string;
  monthlyPlan: boolean;
  estimatedPrice: string | number;
  tags: string;
  level: string;
  demoUrl: string;
  thumbnail: string;
}
export type CourseLink = {
  title: string;
  url: string;
};
export type CourseContentItem = {
  videoUrl: string;
  title: string;
  description: string;
  videoSection: string;
  videoLength?: string | number;
  suggestion?: string;
  links: CourseLink[];
  [key: string]: any;
};
const STEPS = [
  "Course Information",
  "Course Options",
  "Course Content",
  "Course Preview",
];
const CreateCourse: FC = () => {
  const router = useRouter();
  const [createCourse, { isLoading }] = useCreateCourseMutation();
  const [active, setActive] = useState<number>(0);
  const [courseInfo, setCourseInfo] = useState<CourseInfoState>({
    name: "",
    description: "",
    categories: "",
    price: "",
    currency: "USD",
    monthlyPlan: false,
    estimatedPrice: "",
    tags: "",
    level: "",
    demoUrl: "",
    thumbnail: "",
  });
  const [benefits, setBenefits] = useState<{ title: string }[]>([
    { title: "" },
  ]);
  const [prerequisites, setPrerequisites] = useState<{ title: string }[]>([
    { title: "" },
  ]);
  const [courseContentData, setCourseContentData] = useState<
    CourseContentItem[]
  >([
    {
      suggestion: "",
      videoUrl: "",
      title: "",
      description: "",
      videoSection: "Untitled Section",
      videoLength: "",
      links: [{ title: "", url: "" }],
    },
  ]);
  // Always keep the assembled course payload in sync with form state
  const courseData = useMemo(
    () => ({
      name: courseInfo.name.trim(),
      description: courseInfo.description.trim(),
      categories: courseInfo.categories,
      price: {
        currency: courseInfo.currency.toUpperCase(),
        price: Number(courseInfo.price),
        monthlyPlan: courseInfo.monthlyPlan,
        estimatedPrice:
          courseInfo.estimatedPrice === ""
            ? undefined
            : Number(courseInfo.estimatedPrice),
      },
      monthlyPlan: courseInfo.monthlyPlan,
      estimatedPrice:
        courseInfo.estimatedPrice === ""
          ? undefined
          : Number(courseInfo.estimatedPrice),
      tags: courseInfo.tags.trim(),
      thumbnail: courseInfo.thumbnail,
      level: courseInfo.level.trim(),
      demoUrl: courseInfo.demoUrl.trim(),
      totalVideos: courseContentData.length,
      benefits: benefits.map((b) => ({ title: b.title.trim() })),
      prerequisites: prerequisites.map((p) => ({ title: p.title.trim() })),
      courseData: courseContentData.map((item) => ({
        videoUrl: item.videoUrl.trim(),
        title: item.title.trim(),
        videoLength: item.videoLength,
        description: item.description.trim(),
        videoSection: item.videoSection.trim(),
        links: item.links.map((link) => ({
          title: link.title.trim(),
          url: link.url.trim(),
        })),
        suggestion: item.suggestion?.trim() || "",
      })),
    }),
    [courseInfo, benefits, prerequisites, courseContentData],
  );
  // Kept for CourseContent prop compatibility (data is already reactive via useMemo)
  const handleSubmit = () => {};
  const handleCourseCreate = async () => {
    if (isLoading) return;
    try {
      await createCourse(courseData).unwrap();
      toast.success("Course created successfully");
      router.push("/superadmin/Courses");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to create course.");
    }
  };
  return (
    <div className="w-full min-h-screen bg-neutral-50 dark:bg-neutral-950/40">
      {/* Mobile / Tablet Compact Step Progress Bar */}
      <div className="xl:hidden sticky top-0 z-20 border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950/90 backdrop-blur-md px-4 py-3">
        <div className="flex items-center justify-between text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
          <span>
            Step {active + 1} of {STEPS.length}:{" "}
            <strong className="text-neutral-900 dark:text-neutral-100">
              {STEPS[active]}
            </strong>
          </span>
          <span>{Math.round(((active + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Go to ${label}`}
              className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                idx <= active
                  ? "bg-[#37a39a]"
                  : "bg-neutral-200 dark:bg-neutral-800"
              }`}
            />
          ))}
        </div>
      </div>
      {/* Main Content + Sticky Stepper Layout */}
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row items-start gap-6 px-2 sm:px-4 py-4">
        {/* Active Step Form Area */}
        <div className="w-full xl:flex-1 min-w-0 pb-12">
          {active === 0 && (
            <CourseInformation
              courseInfo={courseInfo}
              setCourseInfo={setCourseInfo}
              active={active}
              setActive={setActive}
            />
          )}
          {active === 1 && (
            <CourseData
              benefits={benefits}
              setBenefits={setBenefits}
              prerequisites={prerequisites}
              setPrerequisites={setPrerequisites}
              active={active}
              setActive={setActive}
            />
          )}
          {active === 2 && (
            <CourseContent
              active={active}
              setActive={setActive}
              courseContentData={courseContentData}
              setCourseContentData={setCourseContentData}
              handleSubmit={handleSubmit}
            />
          )}
          {active === 3 && (
            <CoursePreview
              active={active}
              setActive={setActive}
              courseData={courseData}
              handleCourseCreate={handleCourseCreate}
              isEdit={false}
            />
          )}
        </div>
        {/* Desktop Sticky Right Stepper */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-24">
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              Course Setup
            </p>
            <CourseOptions active={active} setActive={setActive} />
          </div>
        </aside>
      </div>
    </div>
  );
};
export default CreateCourse;
