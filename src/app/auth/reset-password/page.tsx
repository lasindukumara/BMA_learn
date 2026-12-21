"use client";

import React, { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Check,
} from "lucide-react";
import { useResetPasswordMutation } from "@/redux/Auth/authApi";

const resetPasswordSchema = Yup.object().shape({
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "Include at least one uppercase letter")
    .matches(/[a-z]/, "Include at least one lowercase letter")
    .matches(/\d/, "Include at least one number")
    .required("Please enter a new password"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Please confirm your new password"),
});

const ResetPasswordContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get("token") || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [tokenInvalidError, setTokenInvalidError] = useState<string | null>(
    null
  );

  const [resetPassword, { isLoading, isSuccess, data, error }] =
    useResetPasswordMutation();

  const formik = useFormik({
    initialValues: { password: "", confirmPassword: "" },
    validationSchema: resetPasswordSchema,
    onSubmit: async (values) => {
      if (!token) {
        setTokenInvalidError("Reset token is missing from this link.");
        return;
      }
      setTokenInvalidError(null);
      await resetPassword({
        token,
        password: values.password,
      });
    },
  });

  useEffect(() => {
    if (isSuccess && data) {
      toast.success(
        data.message || "Password reset successfully. Redirecting to sign in..."
      );
      const timer = setTimeout(() => {
        router.push("/login");
      }, 1500);
      return () => clearTimeout(timer);
    }

    if (error && "data" in error) {
      const errData = error as { data?: { message?: string } };
      const message =
        errData.data?.message || "Invalid or expired reset link.";
      toast.error(message);

      if (
        message.toLowerCase().includes("token") ||
        message.toLowerCase().includes("expired")
      ) {
        setTokenInvalidError(message);
      }
    }
  }, [isSuccess, data, error, router]);

  const { errors, touched, values, handleChange, handleBlur, handleSubmit } =
    formik;

  const passwordRules = [
    { label: "At least 8 characters", met: values.password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(values.password) },
    { label: "One lowercase letter", met: /[a-z]/.test(values.password) },
    { label: "One number", met: /\d/.test(values.password) },
  ];

  const isMissingToken = !token.trim();

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-zinc-50 dark:bg-[#090B0E] text-zinc-900 dark:text-zinc-100 flex items-center justify-center px-4 py-8 sm:py-12">
      {/* Subtle Ambient Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[42rem] rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-5xl rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#12151B] shadow-xl shadow-zinc-900/5 dark:shadow-black/30 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Academic Editorial Column */}
        <aside className="order-2 lg:order-1 lg:col-span-5 p-6 sm:p-10 bg-zinc-100/70 dark:bg-[#0E1116] border-t lg:border-t-0 lg:border-r border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between">
          <div>
            <Link
              href="/"
              className="hidden lg:inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 group"
            >
              <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20 transition-transform group-hover:scale-105">
                <BookOpen className="w-4 h-4" />
              </span>
              <span>BrightMinds Academy</span>
            </Link>

            <div className="lg:mt-10">
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 dark:bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/20">
                Security Update
              </span>
              <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-zinc-900 dark:text-zinc-50">
                Set a strong new password for your account.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Choose a unique password you haven&apos;t used before. Once
                saved, this recovery link is permanently invalidated.
              </p>
            </div>

            <ul className="mt-7 space-y-3.5 text-sm text-zinc-700 dark:text-zinc-300 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-6">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Encrypted with bcrypt before storage</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>One-time reset link expires immediately on use</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Email notification sent to confirm the change</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Need a new reset link?{" "}
            <Link
              href="/auth/forgot-password"
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 underline underline-offset-4 transition-colors"
            >
              Request another one
            </Link>
          </div>
        </aside>

        {/* Right Form Column */}
        <section className="order-1 lg:order-2 lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          {/* Mobile Brand Header */}
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20">
                <BookOpen className="w-4 h-4" />
              </span>
              <span>BrightMinds Academy</span>
            </Link>
            <Link
              href="/login"
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4"
            >
              Sign in
            </Link>
          </div>

          {isMissingToken ? (
            <div>
              <div className="flex items-start gap-4 mb-6">
                <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-1 ring-inset ring-amber-500/20 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Invalid or missing reset link
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    This page requires a valid password reset token from your
                    recovery email. Request a fresh link to continue.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Link
                  href="/auth/forgot-password"
                  className="w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                >
                  Request New Reset Link
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="w-full py-2.5 px-4 text-xs sm:text-sm font-medium rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </Link>
              </div>
            </div>
          ) : isSuccess ? (
            <div>
              <div className="flex items-start gap-4 mb-6">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Password updated
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Your password has been reset successfully. Redirecting you
                    to sign in...
                  </p>
                </div>
              </div>

              <Link
                href="/login"
                className="w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
              >
                Continue to Sign In
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 mb-6 px-2.5 py-1.5 -ml-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to sign in
              </Link>

              <div className="flex items-start gap-4 mb-6">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Create a new password
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Enter and confirm your new password below.
                  </p>
                </div>
              </div>

              {tokenInvalidError && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs sm:text-sm text-red-700 dark:text-red-300 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{tokenInvalidError}</span>
                  </div>
                  <Link
                    href="/auth/forgot-password"
                    className="shrink-0 font-semibold underline underline-offset-4 hover:text-red-800 dark:hover:text-red-200"
                  >
                    New link
                  </Link>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* New Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 dark:text-zinc-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimum 8 characters"
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={Boolean(
                        errors.password && touched.password
                      )}
                      aria-describedby={
                        errors.password && touched.password
                          ? "password-error"
                          : undefined
                      }
                      className={`w-full pl-10 pr-11 py-2.5 text-sm rounded-xl bg-zinc-50/50 dark:bg-zinc-900/50 border outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-500 ${
                        errors.password && touched.password
                          ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-0 px-3.5 flex items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && touched.password && (
                    <p
                      id="password-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.password}
                    </p>
                  )}

                  {/* Live Password Requirements */}
                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {passwordRules.map((rule) => (
                      <li
                        key={rule.label}
                        className={`flex items-center gap-1.5 text-xs transition-colors ${
                          rule.met
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            rule.met
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-zinc-200/80 dark:bg-zinc-800 text-transparent"
                          }`}
                        >
                          <Check className="w-2.5 h-2.5" />
                        </span>
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Confirm Password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 dark:text-zinc-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter your new password"
                      value={values.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={Boolean(
                        errors.confirmPassword && touched.confirmPassword
                      )}
                      aria-describedby={
                        errors.confirmPassword && touched.confirmPassword
                          ? "confirm-password-error"
                          : undefined
                      }
                      className={`w-full pl-10 pr-11 py-2.5 text-sm rounded-xl bg-zinc-50/50 dark:bg-zinc-900/50 border outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-500 ${
                        errors.confirmPassword && touched.confirmPassword
                          ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute inset-y-0 right-0 px-3.5 flex items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && touched.confirmPassword && (
                    <p
                      id="confirm-password-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-2.5 px-4 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-sm shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-2 dark:focus:ring-offset-[#12151B] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

const ResetPasswordPage = () => {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen w-full bg-zinc-50 dark:bg-[#090B0E] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
        </main>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
};

export default ResetPasswordPage;
