"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  Mail,
  MailCheck,
  AlertCircle,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import { useForgotPasswordMutation } from "@/redux/Auth/authApi";

const forgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .trim()
    .email("Please enter a valid email address")
    .required("Please enter your email address"),
});

type Step = "request" | "sent";

const RESEND_COOLDOWN_SECONDS = 30;

const ForgotPasswordPage = () => {
  const [step, setStep] = useState<Step>("request");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [
    forgotPassword,
    {
      isLoading,
      isSuccess,
      data,
      error,
    },
  ] = useForgotPasswordMutation();

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: forgotPasswordSchema,
    onSubmit: async (values) => {
      const cleanedEmail = values.email.trim();
      setSubmittedEmail(cleanedEmail);
      await forgotPassword({ email: cleanedEmail });
    },
  });

  useEffect(() => {
    if (isSuccess && data) {
      toast.success(
        data.message || "Password reset instructions sent to your email."
      );
      setStep("sent");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    }

    if (error && "data" in error) {
      const errData = error as { data?: { message?: string } };
      toast.error(
        errData.data?.message || "Unable to send reset instructions."
      );
    }
  }, [isSuccess, data, error]);

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0 || isLoading || !submittedEmail) return;
    await forgotPassword({ email: submittedEmail });
  };

  const { errors, touched, values, handleChange, handleBlur, handleSubmit } =
    formik;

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
        {/* Left Academic Editorial Column (Moves below form on mobile) */}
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
                Account Recovery
              </span>
              <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-zinc-900 dark:text-zinc-50">
                Regain access to your student portal safely.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Enter your registered email address and we will send secure
                instructions to reset your password.
              </p>
            </div>

            <ul className="mt-7 space-y-3.5 text-sm text-zinc-700 dark:text-zinc-300 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-6">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Time-limited encrypted recovery link</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Your coursework and progress remain untouched</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Instant sign-in once your new password is set</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Remembered your password?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 underline underline-offset-4 transition-colors"
            >
              Sign in to your portal
            </Link>
          </div>
        </aside>

        {/* Right Form Column (First on mobile) */}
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
              href="/auth/login"
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4"
            >
              Sign in
            </Link>
          </div>

          {step === "request" ? (
            <div>
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 mb-6 px-2.5 py-1.5 -ml-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to sign in
              </Link>

              <div className="flex items-start gap-4 mb-7">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/20 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Forgot your password?
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    No worries. Enter the email associated with your account and
                    we&apos;ll send you a reset link.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 dark:text-zinc-500">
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
                      aria-invalid={Boolean(errors.email && touched.email)}
                      aria-describedby={
                        errors.email && touched.email
                          ? "email-error"
                          : undefined
                      }
                      className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-zinc-50/50 dark:bg-zinc-900/50 border outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-500 ${
                        errors.email && touched.email
                          ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      }`}
                    />
                  </div>
                  {errors.email && touched.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-sm shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-2 dark:focus:ring-offset-[#12151B] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending Instructions...
                    </>
                  ) : (
                    <>
                      Send Reset Instructions
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => {
                  setStep("request");
                  setCooldown(0);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 mb-6 px-2.5 py-1.5 -ml-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Use a different email
              </button>

              <div className="flex items-start gap-4 mb-6">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/20 flex items-center justify-center shrink-0">
                  <MailCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Check your inbox
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    We sent password reset instructions to{" "}
                    <span className="inline-block font-medium text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800/90 px-2 py-0.5 rounded-md break-all">
                      {submittedEmail}
                    </span>
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/40 p-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
                Didn&apos;t receive the email? Check your spam or junk folder,
                or request a new link below.
              </div>

              <div className="space-y-3">
                <Link
                  href="/login"
                  className="w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-sm shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-2 dark:focus:ring-offset-[#12151B] transition-all flex items-center justify-center gap-2"
                >
                  Return to Sign In
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || isLoading}
                  className="w-full py-2.5 px-4 text-xs sm:text-sm font-medium rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Resending...
                    </>
                  ) : cooldown > 0 ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      Resend email in {cooldown}s
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      Resend Reset Email
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default ForgotPasswordPage;
