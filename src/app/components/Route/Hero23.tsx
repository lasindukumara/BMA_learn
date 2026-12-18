// import Image from "next/image";
// import React, { FC, useState } from "react";
// import { BiSearch } from "react-icons/bi";

// import { useGetHeroDataQuery } from "@/redux/features/layout/layout";
// import Loader from "../Loader/Loader";
// import { useRouter } from "next/navigation";

// const Hero: FC = () => {
//   //function Hero({}: Props) {

//   const [search, setSearch] = useState("");
//   const router = useRouter();

//   const handleSearch = () => {
//     if (search.trim() === "") return;
//     router.push(`/Courses?title=${encodeURIComponent(search)}`); // Template literal and safe encoding
//   };

//   const { data, refetch, isLoading, error } = useGetHeroDataQuery("Banner", {
//     refetchOnMountOrArgChange: true,
//   });
//   const [searchQuery, setSearchQuery] = React.useState("");
//   const handleSearchSubmit = (e: any) => {
//     e.preventDefault();
//     // Handle search logic here
//     console.log("Search query:", searchQuery);
//   };
//   const handleSearchChange = (e: any) => {
//     setSearchQuery(e.target.value);
//   };
//   return (
//     <section className="relative w-full  min-h-[70vh] lg:min-h-[80vh] flex md800:flex-row-reverse flex-col items-center justify-center lg:justify-start overflow-hidden sp">
//       {/* Hero Image Container */}
//       <div className=" top-20 lg:top-auto lg:right-0 h-[40vh] w-[50vh] lg:h-[600px] lg:w-[600px] xl:h-[700px] xl:w-[700px] z-0  opacity-50 hover:scale-125">
//         {" "}
//         <div className="relative w-full h-full">
//           {isLoading ? (
//             <Loader />
//           ) : (
//             <Image
//               src={data?.layout?.banner?.image?.url || "/assets/applogos4x.png"}
//               alt="Online learning platform illustration"
//               fill
//               className="object-contain"
//               priority
//               sizes="(max-width:1024px) 50px, (max-width:1500px) 600px, 700px"
//             />
//           )}
//         </div>
//       </div>
//       {/* Hero Content */}
//       <div className="relative z-10 w-full  max-w-7xl mx-auto px-4 md800:ml-25 sm:px-6 lg:px-8">
//         <div className="lg:w-3/5 xl:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left mt-4 md800:mt-32 lg:mt-0">
//           {/* Main Heading */}
//           <h1 className="text-3xl sm:text-4xl lg:text-6xl xl:text-7xl font-semibold font-josefin leading-tight lg:leading-tight text-gray-800 dark:text-white">
//             {data?.layout?.banner?.title ||
//               "Improve Your Online Learning Experience"}

//             <span className="block text-blue-600 dark:text-blue-400">
//               Instantly
//             </span>
//           </h1>
//           {/* Subheading */}
//           <p className="text-lg sm:text-xl font-medium font-josefin text-gray-600 dark:text-gray-300 mt-6 max-w-2xl">
//             {data?.layout?.banner?.subTitle ? (
//               data.layout.banner.subTitle
//             ) : (
//               <>
//                 We have{" "}
//                 <span className="font-bold text-blue-600 dark:text-blue-400">
//                   40k+ Online courses
//                 </span>{" "}
//                 &{" "}
//                 <span className="font-bold text-green-600 dark:text-green-400">
//                   500K+ registered students
//                 </span>
//                 . Find your desired course from them.
//               </>
//             )}
//           </p>

//           {/* Search Form */}
//           <form
//             onSubmit={handleSearchSubmit}
//             className="w-full max-w-2xl mt-8"
//             role="search"
//             aria-label="Course search"
//           >
//             <div className="relative flex items-center">
//               <input
//                 type="search"
//                 placeholder="Search Courses..."
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 // value={searchQuery}
//                 // onChange={handleSearchChange}
//                 className="w-full h-14 px-6 pr-14 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 shadow-sm"
//                 aria-label="Search for courses"
//               />
//               <button
//                 type="submit"
//                 className="absolute right-2 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
//                 aria-label="Submit search"
//                 onClick={handleSearch}
//               >
//                 <BiSearch
//                   className="text-gray-500 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
//                   size={24}
//                 />
//               </button>
//             </div>
//           </form>
//           {/* Optional: Popular Searches */}
//           <div className="mt-6 flex flex-wrap gap-2 justify-center lg:justify-start">
//             <span className="text-sm text-gray-500 dark:text-gray-400">
//               Popular:
//             </span>
//             {[
//               "Web Development",
//               "Data Science",
//               "UI/UX Design",
//               "Marketing",
//             ].map((tag) => (
//               <button
//                 key={tag}
//                 className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200"
//                 onClick={() => setSearch(tag)}
//               >
//                 {tag}
//               </button>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };
// export default Hero;
"use client";

import Image from "next/image";
import React, { FC, FormEvent, useState } from "react";
import { BiSearch } from "react-icons/bi";
import { useRouter } from "next/navigation";
import { useGetHeroDataQuery } from "@/redux/features/layout/layout";
import Loader from "../Loader/Loader";

const POPULAR_TAGS = [
  "Web Development",
  "Data Science",
  "UI/UX Design",
  "Marketing",
];

const Hero: FC = () => {
  const [search, setSearch] = useState("");
  const router = useRouter();

  const { data, isLoading } = useGetHeroDataQuery("Banner", {
    refetchOnMountOrArgChange: true,
  });

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedSearch = search.trim();
    if (!trimmedSearch) return;
    router.push(`/Courses?title=${encodeURIComponent(trimmedSearch)}`);
  };

  const banner = data?.layout?.banner;

  return (
    <section className="relative w-full min-h-[75vh] lg:min-h-[82vh] bg-white dark:bg-slate-950 flex items-center overflow-hidden py-14 lg:py-20">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row-reverse items-center justify-between gap-12">
        {/* Hero Image Container */}
        <div className="relative w-full max-w-[340px] h-[300px] sm:max-w-[420px] sm:h-[380px] lg:max-w-[500px] lg:h-[500px] flex-shrink-0 flex items-center justify-center">
          {/* Subtle Radial Glow to ground the crest */}
          <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-blue-100/80 via-slate-100/60 to-amber-100/50 dark:from-blue-900/20 dark:via-slate-800/30 dark:to-amber-900/10 blur-3xl -z-0" />

          <div className="relative w-full h-full z-10 transition-transform duration-300 ease-in-out hover:scale-105">
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader />
              </div>
            ) : (
              <Image
                src={banner?.image?.url || "/assets/applogos4x.png"}
                alt="Online learning platform illustration"
                fill
                className="object-contain"
                priority
                sizes="(max-width: 1024px) 420px, 500px"
              />
            )}
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-josefin leading-tight text-slate-900 dark:text-white tracking-tight">
            {banner?.title || (
              <>
                Improve Your Online Learning Experience{" "}
                <span className="text-blue-600 dark:text-blue-400">
                  Instantly
                </span>
              </>
            )}
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg font-medium font-josefin text-slate-600 dark:text-slate-300 mt-6 max-w-xl leading-relaxed">
            {banner?.subTitle ? (
              banner.subTitle
            ) : (
              <>
                We have{" "}
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  40k+ Online courses
                </span>{" "}
                &amp;{" "}
                <span className="font-semibold text-slate-900 dark:text-white">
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
                className="w-full h-14 px-5 pr-14 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-600/10 transition-all duration-200 shadow-sm"
                aria-label="Search for courses"
              />
              <button
                type="submit"
                className="absolute right-2 h-10 w-10 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                aria-label="Submit search"
              >
                <BiSearch size={20} />
              </button>
            </div>
          </form>

          {/* Popular Searches */}
          <div className="mt-6 flex flex-wrap items-center gap-2 justify-center lg:justify-start">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Popular:
            </span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearch(tag)}
                className="px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200/80 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;