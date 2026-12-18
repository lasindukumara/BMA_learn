import Image from "next/image";
import React from "react";
import { Star, ThumbsUp, CheckCircle } from "lucide-react";
type Props = {
  item: {
    avatar?: string;
    name?: string;
    comment?: string;
    rating: number;
    date:string;
    verified: boolean;
    helpful: number;
  };
};

const ReviewCard = ({ item }: Props) => {
  return (
    <div className="w-full h-full max-w-sm mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      {/* Header Section */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Avatar with status indicator */}
          <div className="relative flex-shrink-0">
            <img
              src={item.avatar || "/assets/applogos4x.png"}
              alt={`${item.name || "Anonymous"}'s avatar`}
              className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 dark:border-blue-400 shadow-sm"
            />
            {item.verified && (
              <div className="absolute -bottom-0.5 -right-0.5 bg-blue-500 rounded-full p-0.5">
                <CheckCircle className="w-3 h-3 text-white" fill="white" />
              </div>
            )}
          </div>

          {/* User Info and Rating */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  {item.name || "Anonymous"}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {item.date || "Recently"}
                </p>
              </div>
            </div>

            {/* Star Rating */}
            <div className="flex items-center gap-1 mt-1.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < (item.rating || 0)
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-300 dark:text-gray-600"
                  }`}
                />
              ))}
              <span className="ml-1 text-xs font-semibold text-gray-700 dark:text-gray-300">
                {item.rating || 0}.0
              </span>
            </div>
          </div>
        </div>

        {/* Review Comment */}
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-3 leading-relaxed">
          {item.comment || "No review provided."}
        </p>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors group">
            <ThumbsUp className="w-3.5 h-3.5 text-gray-600 dark:text-gray-300 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Helpful ({item.helpful || 0})
            </span>
          </button>

          <button className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
            View Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;