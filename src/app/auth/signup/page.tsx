"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-hot-toast";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Loader2,
  User,
  Mail,
  Lock,
  Check,
  AlertCircle,
} from "lucide-react";
import {
  useRegisterMutation,
  useActivationMutation,
} from "@/redux/Auth/authApi";

const signupSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .min(3, "Full name must be at least 3 characters")
    .required("Please enter your full name"),
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Please enter your email address"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Please enter a password"),
});

type Step = "register" | "verify";

const SignupPage = () => {
  const router = useRouter();
  const { token } = useSelector((state: any) => state.auth);

  const [step, setStep] = useState<Step>("register");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [otpError, setOtpError] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [
    register,
    {
      isLoading: isRegistering,
      isSuccess: isRegisterSuccess,
      data: registerData,
      error: registerError,
    },
  ] = useRegisterMutation();

  const [
    activate,
    {
      isLoading: isActivating,
      isSuccess: isActivateSuccess,
      error: activateError,
    },
  ] = useActivationMutation();

  const formik = useFormik({
    initialValues: { name: "", email: "", password: "" },
    validationSchema: signupSchema,
    onSubmit: async (values) => {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
    },
  });

  useEffect(() => {
    if (isRegisterSuccess && registerData) {
      toast.success(
        registerData.message || "Verification code sent to your email."
      );
      setStep("verify");
    }

    if (registerError && "data" in registerError) {
      const errData = registerError as { data?: { message?: string } };
      toast.error(errData.data?.message || "Registration failed.");
    }
  }, [isRegisterSuccess, registerData, registerError]);

  useEffect(() => {
    if (isActivateSuccess) {
      toast.success("Account verified. Redirecting to sign in...");
      router.push("/login");
    }

    if (activateError && "data" in activateError) {
      const errData = activateError as { data?: { message?: string } };
      toast.error(errData.data?.message || "Invalid or expired code.");
      setOtpError(true);
    }
  }, [isActivateSuccess, activateError, router]);

  useEffect(() => {
    if (step === "verify") {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtpError(false);

    const updated = [...otp];
    updated[index] = digit;
    setOtp(updated);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    setOtpError(false);
    const updated = Array(6).fill("");
    pasted.split("").forEach((char, idx) => {
      updated[idx] = char;
    });
    setOtp(updated);

    const focusIndex = Math.min(pasted.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");

    if (code.length !== 6) {
      setOtpError(true);
      toast.error("Please enter the complete 6-digit verification code.");
      return;
    }

    await activate({
      activation_token: token,
      activation_code: code,
    });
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
                Student Enrollment
              </span>
              <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-zinc-900 dark:text-zinc-50">
                Structured learning built for academic rigor.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Create your student account to access curated coursework,
                assessments, and verified academic resources.
              </p>
            </div>

            <ul className="mt-7 space-y-3.5 text-sm text-zinc-700 dark:text-zinc-300 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-6">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Self-paced modules and structured lecture notes</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Progress tracking and diagnostic evaluations</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span>Verified institutional email protection</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Already enrolled?{" "}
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

          {/* Step Progress Bar */}
          <nav
            aria-label="Registration progress"
            className="flex items-center gap-3 pb-6 mb-7 border-b border-zinc-200/80 dark:border-zinc-800/80"
          >
            <div
              className={`inline-flex items-center gap-2.5 text-xs font-medium transition-colors ${
                step === "register"
                  ? "text-zinc-900 dark:text-zinc-100"
                  : "text-emerald-700 dark:text-emerald-400"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-colors ${
                  step === "register"
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {step === "verify" ? <Check className="w-3.5 h-3.5" /> : "1"}
              </span>
              <span>Account Details</span>
            </div>

            <div className="h-0.5 flex-1 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className={`h-full bg-emerald-600 transition-all duration-300 ${
                  step === "verify" ? "w-full" : "w-0"
                }`}
              />
            </div>

            <div
              className={`inline-flex items-center gap-2.5 text-xs font-medium transition-colors ${
                step === "verify"
                  ? "text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-400 dark:text-zinc-500"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-colors ${
                  step === "verify"
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                    : "border border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400"
                }`}
              >
                2
              </span>
              <span>Verification</span>
            </div>
          </nav>

          {step === "register" ? (
            <div>
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Create your account
                </h2>
                <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                  Enter your details below to register for a student profile.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 dark:text-zinc-500">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. A.H.K. Lasindu Kumara"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={Boolean(errors.name && touched.name)}
                      aria-describedby={
                        errors.name && touched.name ? "name-error" : undefined
                      }
                      className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-zinc-50/50 dark:bg-zinc-900/50 border outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-500 ${
                        errors.name && touched.name
                          ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      }`}
                    />
                  </div>
                  {errors.name && touched.name && (
                    <p
                      id="name-error"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email Address */}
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
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Password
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
                      placeholder="Minimum 6 characters"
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
                      className="absolute inset-y-0 right-0 px-3.5 flex items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors focus:outline-none focus-visible:text-emerald-600 cursor-pointer"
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
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Primary CTA */}
                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full mt-2 py-2.5 px-4 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-sm shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-2 dark:focus:ring-offset-[#12151B] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isRegistering ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Continue to Verification
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3 text-xs text-zinc-400 dark:text-zinc-500">
                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                <span>Or register with</span>
                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="py-2.5 px-3 text-xs font-medium rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-400/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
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
                  className="py-2.5 px-3 text-xs font-medium rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-400/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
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
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => {
                  setStep("register");
                  setOtp(Array(6).fill(""));
                  setOtpError(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 mb-6 px-2.5 py-1.5 -ml-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Edit registration details
              </button>

              <div className="flex items-start gap-4 mb-7">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Verify your email address
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Enter the 6-digit activation code sent to{" "}
                    <span className="inline-block font-medium text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800/90 px-2 py-0.5 rounded-md break-all">
                      {values.email}
                    </span>
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifySubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                    6-Digit Verification Code
                  </label>
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={handleOtpPaste}
                        aria-label={`Verification digit ${index + 1}`}
                        aria-invalid={otpError}
                        className={`h-12 sm:h-14 w-full text-center font-mono text-lg sm:text-xl font-semibold rounded-xl border outline-none transition-all ${
                          otpError
                            ? "border-red-500 bg-red-50/40 dark:bg-red-950/20 text-red-600 dark:text-red-400 focus:ring-2 focus:ring-red-500/20"
                            : digit
                            ? "border-emerald-600/60 dark:border-emerald-500/60 bg-emerald-50/30 dark:bg-emerald-950/20 text-zinc-900 dark:text-zinc-100 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                            : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-900 dark:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700 focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        }`}
                      />
                    ))}
                  </div>
                  {otpError && (
                    <p
                      role="alert"
                      className="mt-2.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      Please check the code and try again.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isActivating}
                  className="w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-sm shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-2 dark:focus:ring-offset-[#12151B] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isActivating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying Code...
                    </>
                  ) : (
                    <>
                      Verify & Activate Account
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

export default SignupPage;
