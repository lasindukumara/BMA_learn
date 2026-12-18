"use client";

import React, {
  FC,
  FormEvent,
  ChangeEvent,
  DragEvent,
  useState,
  useCallback,
  useMemo,
} from "react";
import {
  AiOutlineCloudUpload,
  AiOutlineDelete,
  AiOutlineArrowRight,
  AiOutlineTag,
  AiOutlineLink,
} from "react-icons/ai";
import { useGetHeroDataQuery } from "@/redux/features/layout/layout";

type Props = {
  courseInfo: any;
  setCourseInfo: (courseInfo: any) => void;
  active: number;
  setActive: (step: number) => void;
};

interface Category {
  _id: string;
  title: string;
}

const LEVEL_PRESETS = ["Beginner", "Intermediate", "Expert", "All Levels"];

function useFileReader(onLoad: (data: string) => void) {
  return useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === FileReader.DONE && typeof reader.result === "string") {
          onLoad(reader.result);
        }
      };
      reader.readAsDataURL(file);
    },
    [onLoad]
  );
}

const CourseInformation: FC<Props> = ({
  courseInfo,
  setCourseInfo,
  active,
  setActive,
}) => {
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { data, isLoading: categoriesLoading } = useGetHeroDataQuery(
    "Categories",
    {}
  );

  const categories: Category[] = useMemo(
    () => data?.layout?.categories || [],
    [data]
  );

  const readFile = useFileReader(
    useCallback(
      (result: string) => {
        setCourseInfo({ ...courseInfo, thumbnail: result });
      },
      [courseInfo, setCourseInfo]
    )
  );

  const processFile = useCallback(
    (file?: File) => {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setUploadError("Please upload a valid image file (PNG, JPG, WebP, etc.).");
        return;
      }
      setUploadError(null);
      readFile(file);
    },
    [readFile]
  );

  const handleChange = useCallback(
    (
      e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
      const { name, value, type } = e.target;
      const parsed = type === "number" && value !== "" ? Number(value) : value;
      setCourseInfo({ ...courseInfo, [name]: parsed });
    },
    [courseInfo, setCourseInfo]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActive(active + 1);
  };

  const onFileInput = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      processFile(e.target.files?.[0]);
      e.target.value = "";
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      processFile(e.dataTransfer.files?.[0]);
    },
    [processFile]
  );

  // Safely resolve thumbnail preview whether string DataURL or existing object { url }
  const thumbnailPreview = useMemo(() => {
    if (!courseInfo?.thumbnail) return "";
    if (typeof courseInfo.thumbnail === "string") return courseInfo.thumbnail;
    return courseInfo.thumbnail?.url || "";
  }, [courseInfo?.thumbnail]);

  // Live preview of comma-separated tags
  const parsedTags = useMemo(() => {
    if (!courseInfo?.tags || typeof courseInfo.tags !== "string") return [];
    return courseInfo.tags
      .split(",")
      .map((t: string) => t.trim())
      .filter(Boolean);
  }, [courseInfo?.tags]);

  // Live discount badge when estimated price > price
  const discountPercent = useMemo(() => {
    const price = Number(courseInfo?.price);
    const estimated = Number(courseInfo?.estimatedPrice);
    if (!estimated || estimated <= price || price < 0) return null;
    return Math.round(((estimated - price) / estimated) * 100);
  }, [courseInfo?.price, courseInfo?.estimatedPrice]);

  const inputBase =
    "w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a] focus:border-transparent transition-colors";
  const labelBase =
    "block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5";

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Course Information
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
          Set up your course fundamentals, pricing model, and cover thumbnail.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Details */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Basic Details
          </h2>

          {/* Course Name */}
          <div>
            <label htmlFor="name" className={labelBase}>
              Course Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="e.g. Full-Stack LMS Platform with Next.js & TypeScript"
              className={inputBase}
              value={courseInfo.name ?? ""}
              onChange={handleChange}
            />
          </div>

          {/* Course Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="description"
                className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
              >
                Course Description
              </label>
              <span className="text-xs text-neutral-400">
                {(courseInfo.description || "").length} chars
              </span>
            </div>
            <textarea
              id="description"
              name="description"
              rows={5}
              placeholder="Describe what students will build, learn, and achieve..."
              className={`${inputBase} resize-y`}
              value={courseInfo.description ?? ""}
              onChange={handleChange}
            />
          </div>

          {/* Category & Level */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="currency" className={labelBase}>
                Currency <span className="text-red-500">*</span>
              </label>
              <input
                id="currency"
                name="currency"
                type="text"
                required
                minLength={3}
                maxLength={3}
                pattern="[A-Za-z]{3}"
                placeholder="USD"
                className={inputBase}
                value={courseInfo.currency ?? "USD"}
                onChange={(event) =>
                  setCourseInfo({
                    ...courseInfo,
                    currency: event.target.value.toUpperCase(),
                  })
                }
              />
            </div>
            <div>
              <label htmlFor="category" className={labelBase}>
                Course Category
              </label>
              <select
                id="category"
                name="categories"
                className={inputBase}
                value={courseInfo.categories ?? ""}
                onChange={handleChange}
                disabled={categoriesLoading}
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : "Select Category"}
                </option>
                {categories.map((item) => (
                  <option value={item._id} key={item._id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="level" className={labelBase}>
                Course Level <span className="text-red-500">*</span>
              </label>
              <input
                id="level"
                name="level"
                type="text"
                list="course-level-presets"
                required
                placeholder="Beginner / Intermediate / Expert"
                className={inputBase}
                value={courseInfo.level ?? ""}
                onChange={handleChange}
              />
              <datalist id="course-level-presets">
                {LEVEL_PRESETS.map((preset) => (
                  <option key={preset} value={preset} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        {/* Section 2: Pricing & Billing */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Pricing & Billing
            </h2>
            {discountPercent !== null && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                {discountPercent}% off shown to students
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="price" className={labelBase}>
                {courseInfo.monthlyPlan
                  ? "Monthly Course Price"
                  : "Course Price"}{" "}
                <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-neutral-400">
                  {(courseInfo.currency || "USD").toUpperCase()}
                </span>
                <input
                  id="price"
                  name="price"
                  type="number"
                  step="any"
                  min={courseInfo.monthlyPlan ? "0.01" : "0"}
                  required
                  placeholder="29"
                  className={`${inputBase} pl-14`}
                  value={courseInfo.price ?? ""}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label htmlFor="estimatedPrice" className={labelBase}>
                Estimated Price{" "}
                <span className="text-neutral-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-neutral-400">
                  {(courseInfo.currency || "USD").toUpperCase()}
                </span>
                <input
                  id="estimatedPrice"
                  name="estimatedPrice"
                  type="number"
                  step="any"
                  min="0"
                  placeholder="79"
                  className={`${inputBase} pl-14`}
                  value={courseInfo.estimatedPrice ?? ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Monthly Plan Toggle Card */}
          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 cursor-pointer hover:border-[#37a39a]/60 transition-colors">
            <input
              type="checkbox"
              checked={Boolean(courseInfo.monthlyPlan)}
              onChange={(e) =>
                setCourseInfo({
                  ...courseInfo,
                  monthlyPlan: e.target.checked,
                })
              }
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 dark:border-neutral-600 text-[#37a39a] focus:ring-[#37a39a] cursor-pointer"
            />
            <div>
              <span className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
                Enable Monthly Plan
              </span>
              <span className="block text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Students pay manually each month; access lasts one month per
                payment.
              </span>
            </div>
          </label>
        </div>

        {/* Section 3: Metadata & Media */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Metadata & Media
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Tags */}
            <div>
              <label htmlFor="tags" className={labelBase}>
                Course Tags <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <AiOutlineTag
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="tags"
                  name="tags"
                  type="text"
                  required
                  placeholder="MERN, Next.js, Tailwind CSS, LMS"
                  className={`${inputBase} pl-9`}
                  value={courseInfo.tags ?? ""}
                  onChange={handleChange}
                />
              </div>
              {parsedTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {parsedTags.map((tag: string, i: number) => (
                    <span
                      key={`${tag}-${i}`}
                      className="px-2 py-0.5 text-xs font-medium rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Demo URL */}
            <div>
              <label htmlFor="demoUrl" className={labelBase}>
                Demo Video URL / ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <AiOutlineLink
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="demoUrl"
                  name="demoUrl"
                  type="text"
                  required
                  placeholder="e.g. eer74fd or video URL"
                  className={`${inputBase} pl-9`}
                  value={courseInfo.demoUrl ?? ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Thumbnail Upload / Drop Zone */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                Course Thumbnail
              </span>
              {thumbnailPreview && (
                <button
                  type="button"
                  onClick={() => setCourseInfo({ ...courseInfo, thumbnail: "" })}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  <AiOutlineDelete size={14} />
                  Remove
                </button>
              )}
            </div>

            <input
              id="course-thumbnail-file"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFileInput}
            />

            <label
              htmlFor="course-thumbnail-file"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative group flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden ${
                thumbnailPreview ? "min-h-[220px]" : "min-h-[180px] p-6"
              } ${
                dragging
                  ? "border-[#37a39a] bg-teal-50/60 dark:bg-teal-950/30"
                  : "border-neutral-300 dark:border-neutral-700 hover:border-[#37a39a] bg-neutral-50/50 dark:bg-neutral-900/40"
              }`}
            >
              {thumbnailPreview ? (
                <>
                  <img
                    src={thumbnailPreview}
                    alt="Course Thumbnail"
                    className="w-full max-h-[320px] object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1.5">
                    <AiOutlineCloudUpload size={28} />
                    <span className="text-sm font-medium">
                      Click or drop to replace thumbnail
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 dark:text-neutral-400 mb-3">
                    <AiOutlineCloudUpload size={24} />
                  </div>
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                    Drag and drop your thumbnail here, or{" "}
                    <span className="text-[#37a39a] underline">browse</span>
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    Recommended 16:9 ratio • PNG, JPG, or WebP
                  </p>
                </div>
              )}
            </label>

            {uploadError && (
              <p className="text-xs text-red-500 mt-2">{uploadError}</p>
            )}
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white transition-colors shadow-sm cursor-pointer"
          >
            Next Step
            <AiOutlineArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseInformation;