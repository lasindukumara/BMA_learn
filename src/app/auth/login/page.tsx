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

  return (
    <main className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#14171C]">
        {/* Left Academic Editorial Column */}
        <aside className="lg:col-span-5 p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] flex flex-col justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight uppercase text-zinc-900 dark:text-zinc-100"
            >
              <span className="w-8 h-8 border border-zinc-900 dark:border-zinc-200 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </span>
              BrightMinds Academy
            </Link>

            <div className="mt-10">
              <p className="text-xs font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
                Student Portal
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
                Continue your academic coursework.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Sign in to resume enrolled modules, review lecture materials,
                and track your assessment progress.
              </p>
            </div>

            <ul className="mt-8 space-y-3.5 text-sm text-zinc-700 dark:text-zinc-300 border-t border-zinc-300 dark:border-zinc-800 pt-6">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Direct access to enrolled courses and syllabus</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Saved bookmarks, notes, and quiz records</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Single sign-on with institutional or social accounts</span>
              </li>
            </ul>
          </div>

          <div className="mt-10 pt-6 border-t border-zinc-300 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
            New to the platform?{" "}
            <Link
              href="/auth/signup"
              className="font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-4 hover:text-emerald-800 dark:hover:text-emerald-400"
            >
              Create a student account
            </Link>
          </div>
        </aside>

        {/* Right Form Column */}
        <section className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6 pb-6 border-b border-zinc-200 dark:border-zinc-800">
            <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Authentication
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              Sign in to your account
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Enter your registered email and password below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="student@domain.edu.lk"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full px-3.5 py-2.5 text-sm bg-transparent border outline-none transition-colors ${
                  errors.email && touched.email
                    ? "border-red-600 dark:border-red-500"
                    : "border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100"
                }`}
              />
              {errors.email && touched.email && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-4"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-3.5 py-2.5 pr-10 text-sm bg-transparent border outline-none transition-colors ${
                    errors.password && touched.password
                      ? "border-red-600 dark:border-red-500"
                      : "border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && touched.password && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-zinc-400 uppercase tracking-wider">
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            Or continue with
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => signIn("google")}
              className="py-2.5 px-3 text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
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
              Google
            </button>
            <button
              type="button"
              onClick={() => signIn("github")}
              className="py-2.5 px-3 text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              GitHub
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;