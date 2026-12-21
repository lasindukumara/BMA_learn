"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-hot-toast";
import { signIn } from "next-auth/react";
import {
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  Mail,
  Lock,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { useLoginMutation } from "@/redux/Auth/authApi";

const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Please enter your email address"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Please enter your password"),
});

const LoginPage = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const [login, { isLoading, isSuccess, error }] = useLoginMutation();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginSchema,
    onSubmit: async ({ email, password }) => {
      await login({
        email: email.trim(),
        password,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      toast.success("Signed in successfully.");
      router.push("/");
      router.refresh();
    }
  }, [isSuccess, router]);

  useEffect(() => {
    if (error && "data" in error) {
      const errData = error as { data?: { message?: string } };
      toast.error(errData.data?.message || "Invalid email or password.");
    }
  }, [error]);

  const { errors, touched, values, handleChange, handleBlur, handleSubmit } =
    formik;

  const hasEmailError = Boolean(errors.email && touched.email);
  const hasPasswordError = Boolean(errors.password && touched.password);

  return (
    <main className="relative min-h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      {/* Subtle Ambient Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-80 w-[44rem] rounded-full bg-emerald-500/10 dark:bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-32 right-0 h-72 w-72 rounded-full bg-zinc-300/40 dark:bg-zinc-800/40 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-5xl rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 shadow-xl shadow-zinc-900/5 dark:shadow-black/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Academic Editorial Column (Stacks below form on mobile for faster sign-in) */}
        <aside className="order-2 lg:order-1 lg:col-span-5 relative p-8 sm:p-10 bg-zinc-50/90 dark:bg-zinc-950/60 border-t lg:border-t-0 lg:border-r border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between">
          <div>
            {/* Desktop Brand Header */}
            <Link
              href="/"
              className="hidden lg:inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 rounded-xl"
            >
              <span className="w-10 h-10 rounded-xl bg-emerald-700 dark:bg-emerald-500 text-white dark:text-zinc-950 flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105">
                <BookOpen className="w-5 h-5" />
              </span>
              <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                BrightMinds Academy
              </span>
            </Link>

            <div className="lg:mt-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 dark:bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-300 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/20">
                <Sparkles className="w-3.5 h-3.5" />
                Student Portal
              </span>

              <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
                Continue your academic coursework.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Sign in to resume enrolled modules, review lecture materials,
                and track your assessment progress.
              </p>
            </div>

            <ul className="mt-8 space-y-4 text-sm text-zinc-700 dark:text-zinc-300 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-7">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 rounded-lg bg-emerald-500/10 dark:bg-emerald-400/10 p-1 text-emerald-700 dark:text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <span className="leading-snug">
                  Direct access to enrolled courses and syllabus
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 rounded-lg bg-emerald-500/10 dark:bg-emerald-400/10 p-1 text-emerald-700 dark:text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <span className="leading-snug">
                  Saved bookmarks, notes, and quiz records
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 rounded-lg bg-emerald-500/10 dark:bg-emerald-400/10 p-1 text-emerald-700 dark:text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <span className="leading-snug">
                  Single sign-on with institutional or social accounts
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-8 lg:mt-10 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              New to the platform?{" "}
              <Link
                href="/auth/signup"
                className="font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 rounded"
              >
                Create a student account
              </Link>
            </p>
          </div>
        </aside>

        {/* Right Authentication Form Column */}
        <section className="order-1 lg:order-2 lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            {/* Compact Mobile Brand Header */}
            <div className="mb-8 lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 rounded-xl"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-700 dark:bg-emerald-500 text-white dark:text-zinc-950 flex items-center justify-center shadow-sm">
                  <BookOpen className="w-4 h-4" />
                </span>
                <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  BrightMinds Academy
                </span>
              </Link>
            </div>

            {/* Form Header */}
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                Authentication
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Sign in to your account
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                Enter your registered email and password below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center transition-colors ${
                      hasEmailError
                        ? "text-red-500 dark:text-red-400"
                        : "text-zinc-400 dark:text-zinc-500"
                    }`}
                  >
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@domain.edu.lk"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={hasEmailError}
                    aria-describedby={hasEmailError ? "email-error" : undefined}
                    className={`w-full rounded-xl pl-10 pr-4 py-2.5 text-sm bg-zinc-50/50 dark:bg-zinc-950/50 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 border outline-none transition-all duration-150 ${
                      hasEmailError
                        ? "border-red-500 dark:border-red-500/80 focus:border-red-600 focus:ring-4 focus:ring-red-500/15"
                        : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 focus:border-emerald-600 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-950 focus:ring-4 focus:ring-emerald-500/15"
                    }`}
                  />
                </div>
                {hasEmailError && (
                  <p
                    id="email-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Password
                  </label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 rounded"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center transition-colors ${
                      hasPasswordError
                        ? "text-red-500 dark:text-red-400"
                        : "text-zinc-400 dark:text-zinc-500"
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={hasPasswordError}
                    aria-describedby={
                      hasPasswordError ? "password-error" : undefined
                    }
                    className={`w-full rounded-xl pl-10 pr-11 py-2.5 text-sm bg-zinc-50/50 dark:bg-zinc-950/50 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 border outline-none transition-all duration-150 ${
                      hasPasswordError
                        ? "border-red-500 dark:border-red-500/80 focus:border-red-600 focus:ring-4 focus:ring-red-500/15"
                        : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 focus:border-emerald-600 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-950 focus:ring-4 focus:ring-emerald-500/15"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-1.5 right-1.5 px-2 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {hasPasswordError && (
                  <p
                    id="password-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {/* Primary Submit CTA */}
              <button
                type="submit"
                disabled={isLoading}
                className="group w-full rounded-xl py-2.5 px-4 text-sm font-semibold bg-emerald-700 text-white hover:bg-emerald-800 active:scale-[0.99] dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 shadow-sm shadow-emerald-900/10 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 transition-all duration-150 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:focus-visible:ring-emerald-400 dark:focus-visible:ring-offset-zinc-900 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-3 text-xs font-medium text-zinc-400 dark:text-zinc-500">
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              <span>Or continue with</span>
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            </div>

            {/* Social / SSO Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => signIn("google")}
                className="w-full rounded-xl py-2.5 px-4 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 active:scale-[0.99] shadow-xs transition-all duration-150 flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 cursor-pointer"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.22-.92 2.25-1.96 2.94v2.45h3.17c1.86-1.71 2.93-4.23 2.93-7.21 0-.69-.06-1.36-.23-1.16z"
                  />
                  <path
                    fill="currentColor"
                    d="M12.17 22c2.65 0 4.88-.88 6.5-2.38l-3.17-2.45c-.88.59-2 1.04-3.33 1.04-2.56 0-4.73-1.73-5.51-4.05H3.39v2.54C5 19.89 8.33 22 12.17 22z"
                  />
                  <path
                    fill="currentColor"
                    d="M6.66 14.16c-.2-.59-.31-1.22-.31-1.88s.11-1.29.31-1.88V7.86H3.39A9.82 9.82 0 0 0 2.35 12.28c0 1.58.38 3.08 1.04 4.42l3.27-2.54z"
                  />
                  <path
                    fill="currentColor"
                    d="M12.17 6.35c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 3.41 14.82 2.56 12.17 2.56 8.33 2.56 5 4.67 3.39 7.86l3.27 2.54c.78-2.32 2.95-4.05 5.51-4.05z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => signIn("github")}
                className="w-full rounded-xl py-2.5 px-4 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 active:scale-[0.99] shadow-xs transition-all duration-150 flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 cursor-pointer"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
                <span>GitHub</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
