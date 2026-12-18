"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  BookOpen,
  MapPin,
  Mail,
  Clock3,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useCreateNewsletterMutation } from "@/redux/features/newsletter/newsletterApi";

const COURSE_LINKS = [
  { name: "Web Development", href: "/Courses?title=web-development" },
  { name: "Data Science", href: "/Courses?title=data-science" },
  { name: "UI/UX Design", href: "/Courses?title=ui-ux-design" },
  { name: "Mobile Development", href: "/Courses?title=mobile-development" },
  { name: "Cloud Computing", href: "/Courses?title=cloud-computing" },
];

const PLATFORM_LINKS = [
  { name: "Course Catalog", href: "/Courses" },
  { name: "Study Resources", href: "/resources" },
  { name: "Become an Instructor", href: "/teach" },
  { name: "About Academy", href: "/about" },
];

const SUPPORT_LINKS = [
  { name: "Help Center", href: "/help" },
  { name: "Contact Support", href: "/support" },
  { name: "Student Forum", href: "/community" },
  { name: "FAQ", href: "/faq" },
];

const LEGAL_LINKS = [
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Terms of Service", href: "/terms" },
  { name: "Refund Policy", href: "/refund-policy" },
];

const Footer = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [createNewsletter, { isLoading, isSuccess, error }] =
    useCreateNewsletterMutation();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail.includes("@")) {
      toast.error("Please enter your name and a valid email address.");
      return;
    }

    await createNewsletter({ name: trimmedName, email: trimmedEmail });
  };

  useEffect(() => {
    if (isSuccess) {
      toast.success("Subscribed to course updates.");
      setName("");
      setEmail("");
    }
  }, [isSuccess]);

  useEffect(() => {
    if (error && "data" in error) {
      const errData = error as { data?: { message?: string } };
      toast.error(errData.data?.message || "Subscription failed. Try again.");
    }
  }, [error]);

  return (
    <footer className="bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-700 dark:text-zinc-300 border-t border-zinc-300 dark:border-zinc-800">
      {/* Main Compact Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand & Newsletter (4 cols) */}
          <div className="sm:col-span-2 lg:col-span-4 lg:pr-6">
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight uppercase text-zinc-900 dark:text-zinc-100"
              >
                <span className="w-7 h-7 border border-zinc-900 dark:border-zinc-200 flex items-center justify-center bg-white dark:bg-[#14171C]">
                  <BookOpen className="w-3.5 h-3.5" />
                </span>
                <span>BrightMinds</span>
              </Link>
              <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-widest border border-zinc-300 dark:border-zinc-700 text-emerald-800 dark:text-emerald-400 bg-[#F4F3EF] dark:bg-[#111318]">
                LMS
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-sm">
              Structured coursework, guided assessments, and verified academic
              resources for self-paced learners.
            </p>

            {/* Compact Newsletter Form */}
            <form onSubmit={handleSubscribe} className="mt-5 space-y-2" noValidate>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                Academic Updates
              </label>
              <input
                type="text"
                name="name"
                placeholder="Full name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-label="Full name"
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#14171C] text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors"
              />
              <div className="flex">
                <input
                  type="email"
                  name="email"
                  placeholder="Email address"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-white dark:bg-[#14171C] text-zinc-900 dark:text-zinc-100 border border-r-0 border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  aria-label="Subscribe to updates"
                  className="px-3.5 py-2 text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <span>Join</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Courses (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 mb-3">
              Courses
            </h3>
            <ul className="space-y-2 text-xs">
              {COURSE_LINKS.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-xs">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 mb-3">
              Support
            </h3>
            <ul className="space-y-2 text-xs">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Campus & Contact (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 mb-3">
              Contact
            </h3>
            <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-800 dark:text-emerald-400" />
                <span>30/7 Sri Hemananda Mawatha, Bataganvila, Galle</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-800 dark:text-emerald-400" />
                <a
                  href="mailto:brightmindsacademyedu.lk@gmail.com"
                  className="break-all hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                >
                  brightmindsacademyedu.lk@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock3 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-800 dark:text-emerald-400" />
                <span>Mon–Sat · 8:00 AM – 8:00 PM</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="bg-[#F4F3EF] dark:bg-[#111318] border-t border-zinc-300 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-400">
          <p>
            © {new Date().getFullYear()} BrightMinds Academy. All rights
            reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;