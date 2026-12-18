import { FC, memo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Ratings from "../../../app/utils/Ratings";
import { AiOutlineUnorderedList } from "react-icons/ai";
import {
  CoursePrice,
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";

interface Course {
  _id: string;
  name: string;
  thumbnail?: {
    url: string;
  };
  ratings: number;
  purchased: number;
  price: number | CoursePrice;
  monthlyPlan?: boolean;
  estimatedPrice?: number;
  courseData?: any[];
}

type Props = {
  item: Course;
  isProfile?: boolean;
};

const CourseCard: FC<Props> = memo(({ item, isProfile }) => {
  const [imageError, setImageError] = useState(false);
  const pricing = getCoursePricing(item);
  
  // Safe fallbacks for data
  const courseName = item.name || "Untitled Course";
  const lectureCount = item.courseData?.length ?? 0;
  const studentCount = item.purchased ?? 0;
  const thumbnailUrl = imageError ? "/default-thumbnail.jpg" : (item.thumbnail?.url || "/default-thumbnail.jpg");

  return (
    <Link
      href={!isProfile ? `/course/${item._id}` : `/course-access/${item._id}`}
      aria-label={`Go to ${courseName}`}
      className="block w-full max-w-sm mx-auto"
    >
      <article className="w-full min-h-[35vh] bg-white dark:bg-slate-600 bg-opacity-90 dark:bg-opacity-30 backdrop-blur-md border border-gray-200 dark:border-white/10 shadow-lg rounded-lg overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-xl focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-opacity-50">
        <div className="relative overflow-hidden">
          <Image
            src={thumbnailUrl}
            width={500}
            height={300}
            className="w-full h-48 object-cover rounded-t transition-transform duration-300 hover:scale-105"
            alt={`${courseName} thumbnail`}
            loading="lazy"
            onError={() => setImageError(true)}
            priority={false}
          />
        </div>

        <div className="p-4 space-y-3">
          <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 min-h-[3.5rem]">
            {courseName}
          </h2>

          <div className="flex items-center justify-between mb-2">
            <Ratings rating={item.ratings} />
            {!isProfile && studentCount > 0 && (
              <span className="text-sm text-gray-700 dark:text-gray-300 hidden sm:inline">
                {studentCount.toLocaleString()} Student{studentCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-base font-medium text-gray-900 dark:text-white">
                {pricing.amount === 0
                  ? "Free"
                  : `${formatCoursePrice(pricing.amount, pricing.currency)}${pricing.monthlyPlan ? " / month" : ""}`}
              </span>
              {pricing.estimatedPrice !== undefined &&
                pricing.estimatedPrice > pricing.amount && (
                <span className="text-sm line-through text-gray-500 dark:text-gray-300">
                  {formatCoursePrice(pricing.estimatedPrice, pricing.currency)}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-2 text-sm text-gray-800 dark:text-white">
              <AiOutlineUnorderedList size={18} aria-hidden="true" />
              <span>{lectureCount} Lecture{lectureCount !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
});

CourseCard.displayName = 'CourseCard';

export default CourseCard;