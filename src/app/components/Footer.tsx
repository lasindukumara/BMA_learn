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
  User,
  Sparkles,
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
    <footer className="bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 space-y-12">
        {/* Newsletter Spotlight Card */}
        <section
          aria-labelledby="footer-newsletter-heading"
          className="relative overflow-hidden rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/50 p-6 sm:p-8 shadow-sm"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-5 space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>Academic Updates</span>
              </div>
              <h2
                id="footer-newsletter-heading"
                className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
              >
                Get new course drops & study guides
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Receive curated academic resources, curriculum releases, and
                learning tips straight to your inbox.
              </p>
            </div>

            <form
              onSubmit={handleSubscribe}
              noValidate
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <div className="sm:col-span-5 relative">
                <label htmlFor="footer-newsletter-name" className="sr-only">
                  Full name
                </label>
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  id="footer-newsletter-name"
                  type="text"
                  name="name"
                  placeholder="Full name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-label="Full name"
                  className="w-full min-w-0 rounded-xl border border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-950 pl-10 pr-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 shadow-xs focus:border-emerald-600 dark:focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:focus:ring-emerald-400/20 transition-all"
                />
              </div>

              <div className="sm:col-span-5 relative">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  id="footer-newsletter-email"
                  type="email"
                  name="email"
                  placeholder="Email address"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                  className="w-full min-w-0 rounded-xl border border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-950 pl-10 pr-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 shadow-xs focus:border-emerald-600 dark:focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:focus:ring-emerald-400/20 transition-all"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  aria-label="Subscribe to updates"
                  className="w-full h-full min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 font-semibold text-sm px-4 py-2.5 shadow-xs hover:shadow disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer group"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <>
                      <span>Join</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Main Navigation & Contact Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column (3 cols) */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 group"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-zinc-950 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>BrightMinds</span>
              </Link>
              <span className="rounded-md border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                LMS
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-xs">
              Structured coursework, guided assessments, and verified academic
              resources for self-paced learners.
            </p>
          </div>

          {/* Courses (2 cols) */}
          <nav aria-label="Courses" className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 mb-4">
              Courses
            </h3>
            <ul className="space-y-2.5 text-sm">
              {COURSE_LINKS.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="inline-block text-zinc-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Platform (2 cols) */}
          <nav aria-label="Platform" className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="inline-block text-zinc-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support (2 cols) */}
          <nav aria-label="Support" className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 mb-4">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="inline-block text-zinc-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Campus & Contact (3 cols) */}
          <div className="sm:col-span-2 lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 mb-4">
              Contact
            </h3>
            <ul className="space-y-3.5 text-sm text-zinc-600 dark:text-zinc-400">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/60">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="leading-snug">
                  30/7 Sri Hemananda Mawatha, Bataganvila, Galle
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/60">
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <a
                  href="mailto:brightmindsacademyedu.lk@gmail.com"
                  className="min-w-0 break-all leading-snug hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400"
                >
                  brightmindsacademyedu.lk@gmail.com
                </a>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/60">
                  <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="leading-snug">
                  Mon–Sat · 8:00 AM – 8:00 PM
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <p>
            © {new Date().getFullYear()} BrightMinds Academy. All rights
            reserved.
          </p>

          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
