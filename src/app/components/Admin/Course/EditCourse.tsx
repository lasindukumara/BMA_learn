"use client";

import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AiOutlineArrowLeft,
  AiOutlineReload,
  AiOutlineWarning,
} from "react-icons/ai";
import CourseOptions from "./CourseOption";
import CourseInformation from "./CourseInformation";
import CourseData from "./CourceData";
import CourseContent from "./CourseContent";
import CoursePreview from "./CoursePreview";
import Loader from "../../Loader/Loader";
import {
  useEditCourseMutation,
  useGetAllCoursesQuery,
} from "../../../../redux/features/courses/coursesApi";

type Props = {
  id: string;
};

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

interface CourseLink {
  title: string;
  url: string;
}

interface CourseContentItem {
  videoUrl: string;
  title: string;
  description: string;
  videoSection: string;
  videoLength?: string | number;
  suggestion?: string;
  links: CourseLink[];
}

const STEPS = [
  "Course Information",
  "Course Options",
  "Course Content",
  "Course Preview",
];

const DEFAULT_CONTENT_ITEM: CourseContentItem = {
  suggestion: "",
  videoUrl: "",
  title: "",
  description: "",
  videoLength: "",
  videoSection: "Untitled Section",
  links: [{ title: "", url: "" }],
};

const EditCourse: FC<Props> = ({ id }) => {
  const router = useRouter();
  const hydratedCourseIdRef = useRef<string | null>(null);

  const {
    isLoading: isFetching,
    data,
    error: fetchError,
    refetch,
  } = useGetAllCoursesQuery({}, { refetchOnMountOrArgChange: true });

  const [editCourse, { isLoading: isUpdating }] = useEditCourseMutation();

  const editCourseData = useMemo(() => {
    const courses = data?.courses ?? [];
    return courses.find((course: any) => course._id === id) || null;
  }, [data, id]);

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
  >([DEFAULT_CONTENT_ITEM]);

  // Hydrate form state safely from server data (once per course ID so background refetches don't wipe edits)
  const hydrateFromCourse = useCallback((course: any) => {
    const resolvedCategory =
      typeof course.categories === "object" && course.categories !== null
        ? course.categories._id || ""
        : course.categories || "";

    const resolvedThumbnail =
      typeof course.thumbnail === "string"
        ? course.thumbnail
        : course.thumbnail?.url || "";
    const priceObject =
      course.price !== null && typeof course.price === "object"
        ? course.price
        : undefined;

    setCourseInfo({
      name: course.name ?? "",
      description: course.description ?? "",
      categories: resolvedCategory,
      price: priceObject?.price ?? course.price ?? "",
      currency: priceObject?.currency ?? "USD",
      monthlyPlan: Boolean(priceObject?.monthlyPlan ?? course.monthlyPlan),
      estimatedPrice:
        priceObject?.estimatedPrice ?? course.estimatedPrice ?? "",
      tags: course.tags ?? "",
      level: course.level ?? "",
      demoUrl: course.demoUrl ?? "",
      thumbnail: resolvedThumbnail,
    });

    setBenefits(
      Array.isArray(course.benefits) && course.benefits.length > 0
        ? course.benefits.map((b: any) => ({ title: b?.title ?? "" }))
        : [{ title: "" }]
    );

    setPrerequisites(
      Array.isArray(course.prerequisites) && course.prerequisites.length > 0
        ? course.prerequisites.map((p: any) => ({ title: p?.title ?? "" }))
        : [{ title: "" }]
    );

    setCourseContentData(
      Array.isArray(course.courseData) && course.courseData.length > 0
        ? course.courseData.map((item: any) => ({
            videoUrl: item?.videoUrl ?? "",
            title: item?.title ?? "",
            description: item?.description ?? "",
            videoLength: item?.videoLength ?? "",
            videoSection: item?.videoSection || "Untitled Section",
            suggestion: item?.suggestion ?? "",
            links:
              Array.isArray(item?.links) && item.links.length > 0
                ? item.links.map((l: any) => ({
                    title: l?.title ?? "",
                    url: l?.url ?? "",
                  }))
                : [{ title: "", url: "" }],
          }))
        : [DEFAULT_CONTENT_ITEM]
    );
  }, []);

  useEffect(() => {
    if (editCourseData && hydratedCourseIdRef.current !== editCourseData._id) {
      hydrateFromCourse(editCourseData);
      hydratedCourseIdRef.current = editCourseData._id;
    }
  }, [editCourseData, hydrateFromCourse]);

  // Keep assembled course payload always in sync with current form state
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
        description: item.description.trim(),
        videoLength: item.videoLength ?? "",
        videoSection: item.videoSection.trim(),
        links: (item.links || []).map((link) => ({
          title: link.title.trim(),
          url: link.url.trim(),
        })),
        suggestion: item.suggestion?.trim() || "",
      })),
    }),
    [courseInfo, benefits, prerequisites, courseContentData]
  );

  // Kept for CourseContent prop compatibility (data is already reactive via useMemo)
  const handleSubmit = () => {};

  const handleCourseUpdate = async () => {
    if (isUpdating || !editCourseData?._id) return;

    try {
      await editCourse({
        id: editCourseData._id,
        data: courseData,
      }).unwrap();
      toast.success("Course updated successfully");
      router.push("/superadmin/Courses");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update course.");
    }
  };

  if (isFetching) {
    return <Loader />;
  }

  if (fetchError || !editCourseData) {
    return (
      <div className="w-full p-4 sm:p-6">
        <div className="max-w-lg mx-auto rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-neutral-950 p-8 text-center shadow-sm">
          <div className="h-11 w-11 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-3">
            <AiOutlineWarning size={22} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            {fetchError ? "Failed to load course" : "Course not found"}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-5">
            {fetchError
              ? "We couldn't fetch the course details from the server."
              : "No course matches the requested ID."}
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/Admin/Courses"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <AiOutlineArrowLeft size={15} />
              Back to Courses
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 transition-colors cursor-pointer"
            >
              <AiOutlineReload size={15} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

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
              handleCourseCreate={handleCourseUpdate}
              isEdit={true}
            />
          )}
        </div>

        {/* Desktop Sticky Right Stepper */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-24">
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              Edit Course
            </p>
            <CourseOptions active={active} setActive={setActive} />
          </div>
        </aside>
      </div>
    </div>
  );
};

export default EditCourse;