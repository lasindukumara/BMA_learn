"use client";

import Image from "next/image";
import React, { FC, FormEvent, useEffect, useMemo, useState } from "react";
import { BiChevronLeft, BiChevronRight, BiSearch } from "react-icons/bi";
import { useRouter } from "next/navigation";
import { useGetHeroDataQuery } from "@/redux/features/layout/layout";
import Loader from "../Loader/Loader";

interface HeroSlide {
  url: string;
  alt: string;
}

const POPULAR_TAGS = [
  "Web Development",
  "Data Science",
  "UI/UX Design",
  "Marketing",
];

// 3 to 5 bright / daytime images for Light Mode
const LIGHT_SLIDES: HeroSlide[] = [
  {
    url: "https://tse1.mm.bing.net/th/id/OIP.cy6nUAFLdgLnEO8IseXaoQHaEK?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    alt: "Students collaborating on digital coursework",
  },
  {
    url: "https://5.imimg.com/data5/SELLER/Default/2023/8/335053542/LW/ET/UN/187260499/school-zone-fine-fissured-airassure-mineral-fiber-ceiling-1000x1000.jpg",
    alt: "Instructor leading an interactive online session",
  },
  {
    url: "https://m.media-amazon.com/images/S/aplus-media-library-service-media/a26fe65d-0cd0-40d0-92c9-e5a3fbbfc85d.__CR0,0,1464,600_PT0_SX1464_V1___.jpg",
    alt: "Modern learning workspace with laptop and study notes",
  },
  {
    url: "/assets/hero-4.jpg",
    alt: "Graduates celebrating career milestones",
  },
];

// 3 to 5 dark / low-key images for Dark Mode
const DARK_SLIDES: HeroSlide[] = [
  {
    url: "https://th.bing.com/th/id/R.cbea91209590457c55b4bd9e3b7bc0f4?rik=38S2iix51y9VPg&pid=ImgRaw&r=0",
    alt: "Cinematic dark classroom environment",
  },
  {
    url: "https://arcadiaquill.com/wp-content/uploads/2023/02/darkemptyclassroom-900x675.jpeg",
    alt: "Evening coding and study workspace",
  },
  {
    url: "/assets/hero-dark-3.jpg",
    alt: "Focused online learning in a dark studio setup",
  },
  {
    url: "/assets/hero-dark-4.jpg",
    alt: "Modern auditorium with moody ambient lighting",
  },
];

const Hero: FC = () => {
  const [search, setSearch] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const router = useRouter();

  const { data, isLoading } = useGetHeroDataQuery("Banner", {
    refetchOnMountOrArgChange: true,
  });

  const banner = data?.layout?.banner;

  const { lightSlides, darkSlides, slideCount } = useMemo(() => {
    const resolvedLight: HeroSlide[] =
      Array.isArray(banner?.lightImages) && banner.lightImages.length > 0
        ? banner.lightImages.slice(0, 5).map((img: { url: string }, i: number) => ({
            url: img.url,
            alt: `Brightminds Academy light banner ${i + 1}`,
          }))
        : LIGHT_SLIDES.slice(0, 5);

    const resolvedDark: HeroSlide[] =
      Array.isArray(banner?.darkImages) && banner.darkImages.length > 0
        ? banner.darkImages.slice(0, 5).map((img: { url: string }, i: number) => ({
            url: img.url,
            alt: `Brightminds Academy dark banner ${i + 1}`,
          }))
        : DARK_SLIDES.slice(0, 5);

    const count = Math.max(resolvedLight.length, resolvedDark.length);

    return {
      lightSlides: resolvedLight,
      darkSlides: resolvedDark,
      slideCount: count,
    };
  }, [banner]);

  const activeIndex = slideCount > 0 ? currentSlide % slideCount : 0;

  useEffect(() => {
    if (isPaused || slideCount <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, slideCount]);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedSearch = search.trim();
    if (!trimmedSearch) return;
    router.push(`/Courses?title=${encodeURIComponent(trimmedSearch)}`);
  };

  return (
    <section
      className="relative w-full min-h-screen bg-white dark:bg-black flex items-center overflow-hidden transition-colors duration-300"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured hero banner"
    >
      {/* Full-Screen Dual-Theme Slideshow */}
      <div className="absolute inset-0 z-0">
        {Array.from({ length: slideCount }).map((_, index) => {
          const isActive = index === activeIndex;
          const lightSlide = lightSlides[index % lightSlides.length];
          const darkSlide = darkSlides[index % darkSlides.length];

          return (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
              aria-hidden={!isActive}
            >
              {/* Light Mode Image */}
              <Image
                src={lightSlide.url}
                alt={lightSlide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`block dark:hidden object-cover object-center transition-transform duration-[6000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />

              {/* Dark Mode Image */}
              <Image
                src={darkSlide.url}
                alt={darkSlide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`hidden dark:block object-cover object-center transition-transform duration-[6000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />
            </div>
          );
        })}

        {/* Theme-Adaptive Vignette Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/55 to-white/25 dark:from-black/85 dark:via-black/60 dark:to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/5 dark:from-black/65 dark:via-transparent dark:to-black/75" />
      </div>

      {/* Left-Aligned Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-24">
        <div className="w-full max-w-2xl flex flex-col items-start text-left">
          {/* Badge */}
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-neutral-900/5 dark:bg-white/10 backdrop-blur-md text-neutral-900 dark:text-white border border-neutral-900/15 dark:border-white/20 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-900 dark:bg-white" />
            Brightminds Academy
          </span>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-josefin leading-tight text-neutral-950 dark:text-white tracking-tight">
            {banner?.title || (
              <>
                Improve Your Online Learning Experience{" "}
                <span className="underline decoration-neutral-900/40 dark:decoration-white/40 decoration-2 underline-offset-8">
                  Instantly
                </span>
              </>
            )}
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg font-normal font-josefin text-neutral-700 dark:text-neutral-200 mt-6 max-w-xl leading-relaxed">
            {banner?.subTitle ? (
              banner.subTitle
            ) : (
              <>
                We have{" "}
                <span className="font-semibold text-neutral-950 dark:text-white">
                  40k+ Online courses
                </span>{" "}
                &amp;{" "}
                <span className="font-semibold text-neutral-950 dark:text-white">
                  500K+ registered students
                </span>
                . Find your desired course from them.
              </>
            )}
          </p>

          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="w-full max-w-xl mt-8"
            role="search"
            aria-label="Course search"
          >
            <div className="relative flex items-center">
              <input
                type="search"
                placeholder="Search Courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                className="w-full h-14 px-5 pr-14 rounded-xl border border-neutral-300 dark:border-white/20 bg-white/85 dark:bg-white/10 backdrop-blur-md text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-neutral-300 focus:bg-white dark:focus:bg-black/80 focus:border-neutral-900 dark:focus:border-white focus:outline-none focus:ring-2 focus:ring-neutral-900/20 dark:focus:ring-white/25 transition-all duration-200 shadow-sm"
                aria-label="Search for courses"
              />
              <button
                type="submit"
                className="absolute right-2 h-10 w-10 flex items-center justify-center rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-950 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
                aria-label="Submit search"
              >
                <BiSearch size={20} />
              </button>
            </div>
          </form>

          {/* Popular Searches */}
          <div className="mt-6 flex flex-wrap items-center gap-2 justify-start">
            <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
              Popular:
            </span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearch(tag)}
                className="px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-white/80 dark:bg-white/10 backdrop-blur-md text-neutral-800 dark:text-white rounded-lg border border-neutral-300/80 dark:border-white/15 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 dark:hover:bg-white dark:hover:text-neutral-950 dark:hover:border-white transition-colors duration-200"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Slide Indicators & Monochrome Controls */}
      {slideCount > 1 && (
        <div className="absolute bottom-6 inset-x-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Hero slide indicators"
            >
              {Array.from({ length: slideCount }).map((_, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setCurrentSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-selected={isActive}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-8 bg-neutral-900 dark:bg-white"
                        : "w-2.5 bg-neutral-900/30 hover:bg-neutral-900/60 dark:bg-white/35 dark:hover:bg-white/70"
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-xs font-medium tracking-wider text-neutral-700 dark:text-neutral-300 mr-1">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(slideCount).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous slide"
                className="h-10 w-10 rounded-full flex items-center justify-center bg-white/80 dark:bg-white/10 backdrop-blur-md border border-neutral-300 dark:border-white/20 text-neutral-900 dark:text-white hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors duration-200"
              >
                <BiChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next slide"
                className="h-10 w-10 rounded-full flex items-center justify-center bg-white/80 dark:bg-white/10 backdrop-blur-md border border-neutral-300 dark:border-white/20 text-neutral-900 dark:text-white hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors duration-200"
              >
                <BiChevronRight size={22} />
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="fixed bottom-5 right-5 z-30 pointer-events-none scale-75 opacity-80">
          <Loader />
        </div>
      )}
    </section>
  );
};

export default Hero;