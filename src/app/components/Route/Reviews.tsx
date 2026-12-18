// // import { styles } from '@/app/styles/style';
// // import React from 'react'
// // import Image from "next/image";
// // import ReviewCard from "../Review/ReviewCard";

// // export const reviews = [
// //   {
// //     name: "Gene Bates",
// //     avatar: "https://randomuser.me/api/portraits/men/1.jpg", // fixed typo in URL
// //
// //profession: "Student | Cambridge University",
// //     comment: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quidem."
// //   },
// //   {
// //     name: "Verna Santos",
// //     avatar: "https://randomuser.me/api/portraits/women/1.jpg",
// //
// // profession: "Full Stack Developer | Quarter Ltd.",
// //     comment: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quidem."
// //   },
// //   {
// //     name: "Jay Gibbs",
// //     avatar: "https://randomuser.me/api/portraits/men/2.jpg",
// //
// // profession: "Computer Systems Engineering Student | Zimbabwe",
// //     comment: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quidem."
// //   }
// // ];

// // const Reviews = () => {
// // return (
// //   <div className="w-[90%] 800px:w-[85%] m-auto px-4 py-8">
// //     <div className="w-full flex flex-col-reverse 800px:flex-row items-center gap-8">
// //       <div className="800px:w-[50%] w-full">
// //         <Image
// //           src={"/assests/applogos4x.png"}
// //           alt="business"
// //           width={300}
// //           height={300}
// //           className="rounded-lg shadow-lg "
// //         />
// //       </div>
// //       <div className="800px:w-[50%] w-full">
// //         <h3 className={`${styles.title} text-3xl 800px:text-[40px] font-bold leading-tight`}>
// //           Our Students Are <span className="text-gradient">Our Strength</span>
// //           <br /> See What They Say About Us
// //         </h3>
// //         <p className={`${styles.label} mt-4 text-gray-600 leading-relaxed`}>
// //           Lorem ipsum dolor sit amet consectetur adipisicing elit. Eaque unde
// //           voluptatum dignissimos, nulla perferendis dolorem voluptate nemo
// //           possimus magni deleniti natus accusamus officiis quasi nihil
// //           commodi, praesentium quidem, quis doloribus?
// //         </p>
// //       </div>
// //     </div>

// //     <h4 className="text-2xl font-semibold mt-12 mb-6 text-center">Student Testimonials</h4>
// //     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 xl:gap-[35px] mb-12">
// //       {reviews.map((item, index) => (
// //         <ReviewCard item={item} key={index} />
// //       ))}
// //     </div>
// //   </div>
// // );

// // };

// // export default Reviews

// import { styles } from "@/app/styles/style";
// import React from "react";
// import Image from "next/image";
// import ReviewCard from "../Review/ReviewCard";
// import { redirect } from "next/navigation";

// // export const reviews = [
// //   {
// //     name: "Gene Bates",
// //     avatar: "https://randomuser.me/api/portraits/men/1.jpg",
// //     comment:
// //       "This platform transformed my learning journey. The courses are well-structured, and the instructors are incredibly knowledgeable. I've gained skills that directly apply to my field!",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 12,
// //   },
// //   {
// //     name: "Verna Santos",
// //     avatar: "https://randomuser.me/api/portraits/women/1.jpg",
// //     comment:
// //       "Outstanding quality! The hands-on projects and real-world examples helped me advance my career. The community support is exceptional, and I always find answers to my questions.",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 9,
// //   },
// //   {
// //     name: "Jay Gibbs",
// //     avatar: "https://randomuser.me/api/portraits/men/2.jpg",
// //     comment:
// //       "Affordable, accessible, and comprehensive. These courses gave me the confidence to pursue my dreams in technology. The flexibility to learn at my own pace was a game-changer!",
// //     rating: 4,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 7,
// //   },
// //   {
// //     name: "Sarah Mitchell",
// //     avatar: "https://randomuser.me/api/portraits/women/2.jpg",
// //     comment:
// //       "The design courses are phenomenal! I learned industry-standard tools and techniques that I use every day. The instructor feedback was invaluable for my growth.",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 11,
// //   },
// //   {
// //     name: "Marcus Chen",
// //     avatar: "https://randomuser.me/api/portraits/men/3.jpg",
// //     comment:
// //       "Best investment in my career! The data science track is comprehensive and up-to-date. I got promoted within 6 months of completing the program.",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 14,
// //   },
// //   {
// //     name: "Emily Rodriguez",
// //     avatar: "https://randomuser.me/api/portraits/women/3.jpg",
// //     comment:
// //       "The digital marketing courses are top-notch. I learned strategies that doubled our client's ROI. Highly recommend to anyone in marketing!",
// //     rating: 4,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 10,
// //   },
// //   {
// //     name: "David Kumar",
// //     avatar: "https://randomuser.me/api/portraits/men/4.jpg",
// //     comment:
// //       "These courses prepared me for FAANG interviews. The problem-solving approach and coding challenges were exactly what I needed. Worth every penny!",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 15,
// //   },
// //   {
// //     name: "Jessica Taylor",
// //     avatar: "https://randomuser.me/api/portraits/women/4.jpg",
// //     comment:
// //       "As a career changer, this platform made the transition smooth. The mentorship and real-world projects gave me the confidence to land my dream job.",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 13,
// //   },
// //   {
// //     name: "Ahmed Hassan",
// //     avatar: "https://randomuser.me/api/portraits/men/5.jpg",
// //     comment:
// //       "The cybersecurity courses are cutting-edge. I learned practical skills that I apply daily. The hands-on labs were incredibly valuable for understanding concepts.",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 8,
// //   },
// //   {
// //     name: "Olivia Brown",
// //     avatar: "https://randomuser.me/api/portraits/women/5.jpg",
// //     comment:
// //       "Excellent content and presentation! The business analytics courses helped me understand data-driven decision making. My clients are impressed with my new skills.",
// //     rating: 4,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 6,
// //   },
// //   {
// //     name: "James Wilson",
// //     avatar: "https://randomuser.me/api/portraits/men/6.jpg",
// //     comment:
// //       "The mobile development track is outstanding! I built 3 apps while learning. The instructors are responsive and the community is supportive.",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 10,
// //   },
// //   {
// //     name: "Sophia Lee",
// //     avatar: "https://randomuser.me/api/portraits/women/6.jpg",
// //     comment:
// //       "Deep learning courses are exceptional! The projects challenged me and the theory was explained clearly. I feel confident tackling complex ML problems now.",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 12,
// //   },
// //   {
// //     name: "Ryan Martinez",
// //     avatar: "https://randomuser.me/api/portraits/men/7.jpg",
// //     comment:
// //       "The DevOps and cloud courses are exactly what the industry needs. Practical, hands-on, and relevant. I automated our entire deployment pipeline!",
// //     rating: 5,
// //     date: "2 days ago",
// //     verified: true,
// //     helpful: 11,
// //   },
// // ];


// export const reviews = [
//   {
//     name: "Kasun Perera",
//     avatar: "https://randomuser.me/api/portraits/men/1.jpg",
//     comment:
//       "Ado, this platform is next level! The courses are well-structured, and the lecturers actually know their stuff. Learned skills that I can actually use at work. Highly recommend!",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 12,
//   },
//   {
//     name: "Nimali Silva",
//     avatar: "https://randomuser.me/api/portraits/women/1.jpg",
//     comment:
//       "Simply superb! The practical projects helped me level up my career big time. The community is also very supportive, never stuck with a bug for long. 10/10!",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 9,
//   },
//   {
//     name: "Lahiru Dissanayake",
//     avatar: "https://randomuser.me/api/portraits/men/2.jpg",
//     comment:
//       "Value for money is insane. These courses gave me the guts to get into tech. The best part is I can watch the videos whenever I want. Shape eke igena gaththa!",
//     rating: 4,
//     date: "2 days ago",
//     verified: true,
//     helpful: 7,
//   },
//   {
//     name: "Dilini Jayawardena",
//     avatar: "https://randomuser.me/api/portraits/women/2.jpg",
//     comment:
//       "The design courses are on another level! Learned all the industry-standard tools we need. The feedback from the instructor was watinawa (valuable) for my improvement.",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 11,
//   },
//   {
//     name: "Nuwan Pradeep",
//     avatar: "https://randomuser.me/api/portraits/men/3.jpg",
//     comment:
//       "Best investment I made for my career! The Data Science track covers everything A to Z. Got a promotion just 6 months after finishing. Wade goda!",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 14,
//   },
//   {
//     name: "Shehani Fernando",
//     avatar: "https://randomuser.me/api/portraits/women/3.jpg",
//     comment:
//       "Digital marketing content is top-notch. Learned strategies that actually work in the SL market. If you are doing marketing, you have to try this!",
//     rating: 4,
//     date: "2 days ago",
//     verified: true,
//     helpful: 10,
//   },
//   {
//     name: "Roshan Kumara",
//     avatar: "https://randomuser.me/api/portraits/men/4.jpg",
//     comment:
//       "These courses were a lifesaver for my SE interviews. The coding challenges are tough but good. Worth every rupee spent. Sirawatama kiyanne, highly recommended.",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 15,
//   },
//   {
//     name: "Tharushi Bandara",
//     avatar: "https://randomuser.me/api/portraits/women/4.jpg",
//     comment:
//       "I switched my field to IT, and this platform made it so easy. The projects gave me full confidence to face interviews. Finally landed a job!",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 13,
//   },
//   {
//     name: "Fazil Ahmed",
//     avatar: "https://randomuser.me/api/portraits/men/5.jpg",
//     comment:
//       "Cybersecurity courses are patta! Learned practical things I use every day. The hands-on labs make it very easy to understand the concepts. Niyamai.",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 8,
//   },
//   {
//     name: "Sanduni Weerasinghe",
//     avatar: "https://randomuser.me/api/portraits/women/5.jpg",
//     comment:
//       "Content is really good. The Business Analytics course taught me how to actually work with data. My boss is also impressed with my new reports.",
//     rating: 4,
//     date: "2 days ago",
//     verified: true,
//     helpful: 6,
//   },
//   {
//     name: "Chathura Gunaratne",
//     avatar: "https://randomuser.me/api/portraits/men/6.jpg",
//     comment:
//       "Mobile Dev track is supiri! I built 3 apps while learning. The instructors reply fast if we have questions. Support is really good.",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 10,
//   },
//   {
//     name: "Hiruni Perera",
//     avatar: "https://randomuser.me/api/portraits/women/6.jpg",
//     comment:
//       "Deep Learning courses are brilliant. Theory is explained very simply, even the hard parts. Now I'm confident to handle big ML projects.",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 12,
//   },
//   {
//     name: "Dinesh Malinda",
//     avatar: "https://randomuser.me/api/portraits/men/7.jpg",
//     comment:
//       "If you want to learn DevOps, this is the place. Very practical and relevant to what companies ask for. Automated our whole pipeline. Supiri wadak!",
//     rating: 5,
//     date: "2 days ago",
//     verified: true,
//     helpful: 11,
//   },
// ];
// const Reviews = () => {
//   return (
//     <div className="w-full bg-gradient-to-b from-transparent via-slate-50/50 to-transparent dark:via-slate-900/30 py-16 overflow-hidden">
//       <div className=" m-auto px-4">
//         {/* Hero Section */}
//         <div className="w-full flex flex-col-reverse 800px:flex-row items-center gap-12 mb-20">
//           {/* Image Section */}
//           <div className="md800:w-[90%] w-full relative group">
//             <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-2xl group-hover:blur-3xl transition-all duration-500 opacity-60"></div>
//             <div className="relative ">
//               <Image
//                 src={"/assets/pexels-kari-alfonso-2151442665-37812753.jpg"}
//                 alt="business"
//                 width={50050}
//                 height={500}
//                 className="rounded-2xl shadow-2xl transform group-hover:scale-[1.02] transition-transform duration-500 w-full h-auto"
//               />
//               {/* Floating Stats */}
//               <div className="absolute -bottom-6 -right-6 bg-white dark:bg-slate-800 rounded-xl shadow-xl p-4 transform hover:scale-105 transition-transform duration-300">
//                 <div className="text-center">
//                   <p className="text-3xl font-bold text-gradient">10k+</p>
//                   <p className="text-sm text-gray-600 dark:text-gray-400">
//                     Happy Students
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Text Section */}
//           <div className="800px:w-[50%] w-full space-y-6">
//             <div className="inline-block">
//               <span className="px-4 py-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 dark:from-blue-500/20 dark:to-purple-500/20 rounded-full text-sm font-semibold text-blue-600 dark:text-blue-400">
//                 ⭐ Student Success Stories
//               </span>
//             </div>

//             <h3
//               className={`${styles.title} text-4xl 800px:text-[48px] font-bold leading-tight`}
//             >
//               Our Students Are{" "}
//               <span className="text-gradient bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
//                 Our Strength
//               </span>
//               <br />
//               <span className="text-3xl 800px:text-[40px]">
//                 See What They Say About Us
//               </span>
//             </h3>

//             <p
//               className={`${styles.label} text-lg text-gray-600 dark:text-gray-300 leading-relaxed`}
//             >
//               Join thousands of successful students who have transformed their
//               careers through our comprehensive learning platform. Our
//               community-driven approach ensures that every learner receives the
//               support and guidance they need to excel.
//             </p>

//             {/* Trust Indicators */}
//             <div className="flex flex-wrap gap-8 pt-4">
//               <div className="flex items-center gap-2">
//                 <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
//                   <span className="text-2xl">✓</span>
//                 </div>
//                 <div>
//                   <p className="font-bold text-gray-900 dark:text-white">
//                     100%
//                   </p>
//                   <p className="text-sm text-gray-600 dark:text-gray-400">
//                     Satisfaction
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
//                   <span className="text-2xl">⚡</span>
//                 </div>
//                 <div>
//                   <p className="font-bold text-gray-900 dark:text-white">
//                     24/7
//                   </p>
//                   <p className="text-sm text-gray-600 dark:text-gray-400">
//                     Support
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Testimonials Section */}
//         <div className="relative">
//           {/* Section Header */}
//           <div className="text-center mb-12">
//             <h4 className="text-3xl 800px:text-4xl font-bold text-gray-900 dark:text-white mb-3">
//               Trusted by{" "}
//               <span className="text-gradient">Learners Worldwide</span>
//             </h4>
//             <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
//               Real stories from real students who achieved their goals with us
//             </p>
//           </div>

//           {/* Scrolling Reviews Carousel */}
//           <div className="relative w-full overflow-hidden py-4 sm:py-6">
//             {/* Gradient overlays - responsive width */}
//             <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 md:w-32 bg-gradient-to-r from-white dark:from-slate-950 to-transparent z-10 pointer-events-none"></div>
//             <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 md:w-32 bg-gradient-to-l from-white dark:from-slate-950 to-transparent z-10 pointer-events-none"></div>

//             {/* Scrolling container - responsive rows and gaps */}
//             <div className="grid grid-rows-2 sm:grid-rows-3 gap-3 sm:gap-4 md:gap-6 grid-flow-col auto-cols-max">
//               {/* Row 1 - Normal speed */}
//               <div className="col-start-1 row-start-1 flex gap-3 sm:gap-4 md:gap-6 animate-scroll hover:pause-animation">
//                 {[...reviews, ...reviews].map((item, index) => (
//                   <div
//                     key={`review-row1-${index}`}
//                     className="w-[280px] sm:w-[320px] md:w-[380px] lg:w-[400px] flex-shrink-0"
//                   >
//                     <ReviewCard item={item} />
//                   </div>
//                 ))}
//               </div>

//               {/* Row 2 - Starts offset with slower animation */}
//               <div
//                 className="col-start-1 row-start-2 flex gap-3 sm:gap-4 md:gap-6 animate-scroll hover:pause-animation"
//                 style={{ animationDelay: "-10s" }}
//               >
//                 {[...reviews.slice(2), ...reviews, ...reviews.slice(0, 2)].map(
//                   (item, index) => (
//                     <div
//                       key={`review-row2-${index}`}
//                       className="w-[280px] sm:w-[320px] md:w-[380px] lg:w-[400px] flex-shrink-0"
//                     >
//                       <ReviewCard item={item} />
//                     </div>
//                   )
//                 )}
//               </div>

//               {/* Row 3 - Different offset (hidden on mobile) */}
//               <div className="hidden sm:flex col-start-1 row-start-3 gap-3 sm:gap-4 md:gap-6 animate-scroll hover:pause-animation">
//                 {[...reviews.slice(4), ...reviews, ...reviews.slice(0, 4)].map(
//                   (item, index) => (
//                     <div
//                       key={`review-row3-${index}`}
//                       className="w-[280px] sm:w-[320px] md:w-[380px] lg:w-[400px] flex-shrink-0"
//                     >
//                       <ReviewCard item={item} />
//                     </div>
//                   )
//                 )}
//               </div>
//             </div>
//           </div>
//           {/* Call to Action */}
//           <div className="text-center mt-16">
//             <p className="text-gray-600 dark:text-gray-400 mb-4">
//               Ready to start your learning journey?
//             </p>
//             <button
//               onClick={() => redirect("/Courses")}
//               className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
//             >
//               Explore Courses →
//             </button>
//           </div>
//         </div>
//       </div>

//       <style jsx>{`
//         @keyframes scroll {
//           0% {
//             transform: translateX(0);
//           }
//           100% {
//             transform: translateX(-50%);
//           }
//         }

//         .animate-scroll {
//           animation: scroll 60s linear infinite;
//         }

//         .hover\:pause-animation:hover {
//           animation-play-state: paused;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default Reviews;
"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import ReviewCard from "../Review/ReviewCard";

export interface ReviewItem {
  name: string;
  avatar: string;
  comment: string;
  rating: number;
  date: string;
  verified: boolean;
  helpful: number;
}

export const reviews: ReviewItem[] = [
  {
    name: "Kasun Perera",
    avatar: "https://randomuser.me/api/portraits/men/1.jpg",
    comment:
      "Machan, this platform is genuinely next level! The courses are properly structured and the lecturers actually know their stuff. Learned practical skills I use daily at my office in Colombo. Highly recommend!",
    rating: 5,
    date: "2 days ago",
    verified: true,
    helpful: 18,
  },
  {
    name: "Nimali Rajapaksa",
    avatar: "https://i.pinimg.com/1200x/53/17/27/531727976b73a83d4e40db55ee40fe3f.jpg",
    comment:
      "Simply superb! Even while doing my degree, the hands-on projects helped me build a solid portfolio. The Discord community is super active too—never stuck with a bug for long. 10/10!",
    rating: 5,
    date: "3 days ago",
    verified: true,
    helpful: 14,
  },
  {
    name: "Lahiru Dissanayake",
    avatar: "https://randomuser.me/api/portraits/men/2.jpg",
    comment:
      "Value for money is insane compared to expensive private institutes. These courses gave me the confidence to switch into tech. Best part is watching the recordings at my own pace. Shape eke igena gaththa!",
    rating: 4,
    date: "5 days ago",
    verified: true,
    helpful: 9,
  },
  {
    name: "Dilini Jayawardena",
    avatar: "https://i.pinimg.com/736x/d9/fd/f5/d9fdf5cc55808753466493f047c3d78f.jpg",
    comment:
      "The UI/UX design track is on another level! Learned Figma and all the industry-standard workflows we actually need. The personalized feedback from the mentor was godak watinawa for my portfolio.",
    rating: 5,
    date: "1 week ago",
    verified: true,
    helpful: 16,
  },
  {
    name: "Pradeepan Selvarajah",
    avatar: "https://randomuser.me/api/portraits/men/3.jpg",
    comment:
      "Best investment I made for my career! The Data Science track covers everything from basics to deployment. Managed to land an Associate Data Analyst role within 5 months. Wade goda!",
    rating: 5,
    date: "1 week ago",
    verified: true,
    helpful: 21,
  },
  {
    name: "Shehani Fernando",
    avatar: "https://i.pinimg.com/736x/d4/5b/2a/d45b2a41eab1ea7c5117769d5cbda00b.jpg",
    comment:
      "Digital marketing content is top-notch. They teach strategies that actually work for the Sri Lankan market and local e-commerce brands, not just generic theory. Aniva try karanna!",
    rating: 4,
    date: "2 weeks ago",
    verified: true,
    helpful: 12,
  },
  {
    name: "Roshan Kumara",
    avatar: "https://randomuser.me/api/portraits/men/4.jpg",
    comment:
      "These courses were a lifesaver for my SE internship interviews. The system design and coding challenges are tough but realistic. Worth every rupee spent. Sirawatama kiyanne, best platform in SL.",
    rating: 5,
    date: "2 weeks ago",
    verified: true,
    helpful: 24,
  },
  {
    name: "Tharushi Bandara",
    avatar: "https://i.pinimg.com/736x/14/33/6a/14336a5d670bb158c149121eb941993f.jpg",
    comment:
      "Coming from a non-IT background, I was nervous about coding, but the instructors explain things so clearly in simple terms. The capstone projects gave me full confidence to face interviews!",
    rating: 5,
    date: "3 weeks ago",
    verified: true,
    helpful: 15,
  },
  {
    name: "Mohamed Fazil",
    avatar: "https://randomuser.me/api/portraits/men/5.jpg",
    comment:
      "Cybersecurity courses are patta! Learned practical penetration testing and security concepts I actually apply at work. The hands-on labs make complex topics super easy to grasp. Niyamai.",
    rating: 5,
    date: "3 weeks ago",
    verified: true,
    helpful: 11,
  },
  {
    name: "Sanduni Weerasinghe",
    avatar: "https://i.pinimg.com/736x/45/8c/12/458c12dbf79501248170ebf0d7e8bd6e.jpg",
    comment:
      "Really solid content. The Business Analytics & Power BI course taught me how to clean and visualize messy data properly. Even my team lead noticed the improvement in my weekly reports.",
    rating: 4,
    date: "1 month ago",
    verified: true,
    helpful: 8,
  },
  {
    name: "Chathura Gunaratne",
    avatar: "https://randomuser.me/api/portraits/men/6.jpg",
    comment:
      "Mobile App Dev track is supiri! Built 3 full-stack apps from scratch while following the lessons, which helped me start freelancing on Fiverr. Instructor support is super fast too.",
    rating: 5,
    date: "1 month ago",
    verified: true,
    helpful: 19,
  },
  {
    name: "Kavitha Subramaniam",
    avatar: "https://randomuser.me/api/portraits/women/6.jpg",
    comment:
      "The AI & Machine Learning modules are brilliant. Even heavy math concepts are broken down intuitively with real examples. Now I feel confident handling end-to-end ML models for my final year project.",
    rating: 5,
    date: "1 month ago",
    helpful: 13,
    verified: true,
  },
  {
    name: "Dinesh Malinda",
    avatar: "https://randomuser.me/api/portraits/men/7.jpg",
    comment:
      "If you want to get into DevOps and Cloud, this is the place. Very practical and aligned with what Sri Lankan tech companies actually ask for in technical rounds. Supiri wadak!",
    rating: 5,
    date: "2 months ago",
    verified: true,
    helpful: 17,
  },
];
const getCarouselRow = (offset: number) => {
  const rotated = [...reviews.slice(offset), ...reviews.slice(0, offset)];
  return [...rotated, ...rotated];
};

const CAROUSEL_ROWS = [
  { id: "row1", items: getCarouselRow(0), delay: "0s", hideOnMobile: false },
  { id: "row2", items: getCarouselRow(2), delay: "-10s", hideOnMobile: false },
  { id: "row3", items: getCarouselRow(4), delay: "-20s", hideOnMobile: true },
];

const Reviews = () => {
  return (
    <section className="w-full bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200/70 dark:border-slate-800 py-20 overflow-hidden">
      <div className=" mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Split Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12 lg:gap-16 mb-24">
          {/* Image Section */}
          <div className="relative group order-2 lg:order-1">
            <div className="absolute -inset-3 bg-gradient-to-tr from-blue-600/15 to-amber-500/10 rounded-2xl blur-2xl opacity-70" />
            <div className="relative">
              <Image
                src="/assets/pexels-kari-alfonso-2151442665-37812753.jpg"
                alt="Students collaborating on online courses"
                width={800}
                height={550}
                className="rounded-2xl shadow-xl w-full max-h-[450px] object-cover transition-transform duration-500 group-hover:scale-[1.01]"
              />
              {/* Floating Stats */}
              <div className="absolute -bottom-5 -right-2 sm:right-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-5 py-3.5">
                <div className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    10k+
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Happy Students
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Text Section */}
          <div className="space-y-6 order-1 lg:order-2 text-left">
            <span className="inline-block px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full">
              ★ Student Success Stories
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              Our Students Are{" "}
              <span className="text-blue-600 dark:text-blue-400">
                Our Strength
              </span>
              <span className="block text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-700 dark:text-slate-300 mt-2">
                See What They Say About Us
              </span>
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Join thousands of successful students who have transformed their
              careers through our comprehensive learning platform. Our
              community-driven approach ensures that every learner receives the
              support and guidance they need to excel.
            </p>

            {/* Trust Indicators */}
            <div className="flex flex-wrap gap-8 pt-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl">
                  ✓
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    100%
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Satisfaction
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xl">
                  ⚡
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    24/7
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Support
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Testimonials Carousel Section */}
        <div className="relative">
          <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
              Trusted by{" "}
              <span className="text-blue-600 dark:text-blue-400">
                Learners Worldwide
              </span>
            </h3>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Real stories from real students who achieved their goals with us
            </p>
          </div>

          {/* Scrolling Reviews Carousel */}
          <div className="relative w-full overflow-hidden">
            {/* Gradient Overlays matched to bg-slate-50 */}
            {/* <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 md:w-32 bg-gradient-to-r from-slate-50 dark:from-slate-900 to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 md:w-32 bg-gradient-to-l from-slate-50 dark:from-slate-900 to-transparent z-10 pointer-events-none" /> */}

            {/* Scrolling Rows */}
            <div className="flex flex-col gap-3 sm:gap-4 md:gap-6">
              {CAROUSEL_ROWS.map((row) => (
                <div
                  key={row.id}
                  className={`${
                    row.hideOnMobile ? "hidden sm:flex" : "flex"
                  } gap-3 sm:gap-4 md:gap-6 w-max animate-scroll hover:pause-animation`}
                  style={{ animationDelay: row.delay }}
                >
                  {row.items.map((item, index) => (
                    <div
                      key={`${row.id}-${item.name}-${index}`}
                      className="w-[280px] sm:w-[320px] md:w-[380px] lg:w-[400px] flex-shrink-0"
                    >
                      <ReviewCard item={item} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center mt-14">
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Ready to start your learning journey?
            </p>
            <Link
              href="/Courses"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-slate-900 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
            >
              Explore Courses →
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-scroll {
          animation: scroll 60s linear infinite;
        }

        .hover\:pause-animation:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};

export default Reviews;