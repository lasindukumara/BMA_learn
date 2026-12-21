"use client";
import React, { useEffect, useState } from "react";
import {
  Construction,
  Mail,
  CheckCircle,
  User,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useCreateNewsletterMutation } from "@/redux/features/newsletter/newsletterApi";
import toast from "react-hot-toast";

export default function UnderConstruction() {
  const [createNewsletter, { isSuccess, error, isLoading }] =
    useCreateNewsletterMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = () => {
    if (email && email.includes("@") && name) {
      createNewsletter({ name, email });
    }
  };

  useEffect(() => {
    if (isSuccess) {
      setSubscribed(true);
      toast.success("Subscribed successfully!");
      setTimeout(() => {
        setName("");
        setEmail("");
        setSubscribed(false);
      }, 3000);
    } else if (error) {
      toast.error(
        `Subscription failed. Please try again. ${
          (error as any)?.data?.message || ""
        }`
      );
    }
  }, [isSuccess, error]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300 flex items-center justify-center px-4 py-12 sm:px-6">
      {/* Subtle Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-[340px] w-[600px] rounded-full bg-amber-500/10 dark:bg-amber-400/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgb(161 161 170 / 0.4) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center text-center">
        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 dark:border-amber-500/25 bg-amber-50/90 dark:bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 mb-6 shadow-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
          </span>
          In Progress
        </div>

        {/* Framed Icon */}
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <Construction
            size={32}
            strokeWidth={1.75}
            className="text-zinc-800 dark:text-zinc-100"
            aria-hidden="true"
          />
        </div>

        {/* Title & Subtitle */}
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white mb-3">
          Under Construction
        </h1>

        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-md text-balance mb-8 leading-relaxed">
          We&apos;re working hard to bring you something amazing. Stay tuned!
        </p>

        {/* Waitlist Card */}
        <div className="w-full max-w-md rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/85 backdrop-blur-md p-6 sm:p-7 shadow-lg shadow-zinc-200/40 dark:shadow-black/30 mb-8 text-left">
          {!subscribed ? (
            <div>
              <div className="mb-5 text-center sm:text-left">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Get notified at launch
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Enter your name and email to receive an update as soon as we
                  go live.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Name Field */}
                  <div>
                    <label
                      htmlFor="newsletter-name"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                    >
                      Name
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                      />
                      <input
                        id="newsletter-name"
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={name}
                        autoComplete="name"
                        onChange={(e) => setName(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleSubscribe()
                        }
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-950/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-all focus:bg-white dark:focus:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/20 focus:border-zinc-900 dark:focus:border-zinc-400"
                      />
                    </div>
                  </div>

                  {/* Email Field */}
                  <div>
                    <label
                      htmlFor="newsletter-email"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                      />
                      <input
                        id="newsletter-email"
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={email}
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleSubscribe()
                        }
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-950/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-all focus:bg-white dark:focus:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/20 focus:border-zinc-900 dark:focus:border-zinc-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Primary CTA */}
                <button
                  type="button"
                  onClick={handleSubscribe}
                  disabled={isLoading}
                  className="group w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 px-5 py-3 text-sm font-semibold shadow-sm hover:bg-zinc-800 dark:hover:bg-zinc-100 active:scale-[0.99] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-white focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Subscribing...
                    </>
                  ) : (
                    <>
                      <Mail size={18} />
                      Notify Me
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 p-5 text-center"
            >
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                <CheckCircle size={22} />
              </div>
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                Thanks! We&apos;ll keep you updated.
              </p>
            </div>
          )}
        </div>

        {/* Contact Footer */}
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Questions? Email us at{" "}
          <a
            href="mailto:brightmindsacademyedu.lk@gmail.com"
            className="font-medium text-zinc-900 dark:text-zinc-100 underline decoration-zinc-300 dark:decoration-zinc-700 underline-offset-4 hover:decoration-zinc-900 dark:hover:decoration-zinc-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-white rounded-sm"
          >
            brightmindsacademyedu.lk@gmail.com
          </a>
        </p>
      </div>
    </main>
  );
}
