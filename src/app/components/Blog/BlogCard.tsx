"use client";
import Image from "next/image";
import Link from "next/link";
import { Clock, Eye, Heart, Calendar, TrendingUp } from "lucide-react";

type BlogCardProps = {
  _id: string;
  category: string;
  title: string;
  subtitle: string;
  author: {
    name: string;
    avatar: {
      public_id: string;
      url: string;
    };
    followers: number;
  };
  createdAt: string;
  readTime: string;
  views: string;
  likes: number;
  image: {
    url: string;
    public_id: string;
  };
  content: string;
  tags: string[];
};

export default function BlogCard(props: BlogCardProps) {
  const {
    category,
    title,
    subtitle,
    author,
    createdAt,
    readTime,
    views,
    likes,
    image,
    tags,
    _id,
  } = props;

  return (
    <Link
      href={`/blog/${_id}`}
      className="group w-full sm:max-w-md rounded-lg overflow-hidden bg-white dark:bg-gray-800 transition-all duration-200 hover:shadow-md shadow border border-gray-200 dark:border-gray-700"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden h-48 sm:h-56 bg-gray-100 dark:bg-gray-700">
        {image?.url && (
          <Image
            src={image.url}
            alt={title}
            width={400}
            height={250}
            className="w-full h-full object-cover"
          />
        )}
        
        {/* Category Badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className="bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium shadow">
            {category}
          </span>
        </div>

        {/* Trending Badge (if likes > 50) */}
        {likes > 50 && (
          <div className="absolute top-4 right-4 z-10">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shadow">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5">
        <h2 className="text-lg sm:text-xl font-bold mt-1 text-gray-900 dark:text-gray-100 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {title}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 line-clamp-2">
          {subtitle}
        </p>

        {/* Author Info */}
        <div className="flex items-center mt-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <Image
            src={author?.avatar?.url}
            alt={author?.name}
            width={32}
            height={32}
            className="rounded-full"
          />
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {author?.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {author?.followers} followers
            </p>
          </div>
        </div>

        {/* Meta Information */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {new Date(createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{readTime}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <Eye className="w-3.5 h-3.5" />
            <span>{views}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <Heart className="w-3.5 h-3.5" />
            <span>{likes}</span>
          </div>
        </div>

        {/* Tags */}
        {tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-md text-xs"
              >
                #{tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">
                +{tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Read More Indicator */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between text-sm font-medium text-blue-600 dark:text-blue-400">
            <span>Read Article</span>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}
