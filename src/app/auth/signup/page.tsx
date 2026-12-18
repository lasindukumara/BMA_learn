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
                Student Enrollment
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
                Structured learning built for academic rigor.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Create your student account to access curated coursework,
                assessments, and verified academic resources.
              </p>
            </div>

            <ul className="mt-8 space-y-3.5 text-sm text-zinc-700 dark:text-zinc-300 border-t border-zinc-300 dark:border-zinc-800 pt-6">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Self-paced modules and structured lecture notes</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Progress tracking and diagnostic evaluations</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>Verified institutional email protection</span>
              </li>
            </ul>
          </div>

          <div className="mt-10 pt-6 border-t border-zinc-300 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
            Already enrolled?{" "}
            <Link
              href="/login"
              className="font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-4 hover:text-emerald-800 dark:hover:text-emerald-400"
            >
              Sign in to your portal
            </Link>
          </div>
        </aside>

        {/* Right Form Column */}
        <section className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          {/* Step Progress Bar */}
          <div className="flex items-center gap-3 pb-6 mb-8 border-b border-zinc-200 dark:border-zinc-800 text-xs font-mono uppercase tracking-wider">
            <span
              className={`inline-flex items-center gap-2 ${
                step === "register"
                  ? "text-zinc-900 dark:text-zinc-100 font-semibold"
                  : "text-emerald-700 dark:text-emerald-400"
              }`}
            >
              <span className="w-5 h-5 border border-current flex items-center justify-center text-[11px]">
                1
              </span>
              Account Details
            </span>
            <span className="h-px flex-1 bg-zinc-300 dark:bg-zinc-800" />
            <span
              className={`inline-flex items-center gap-2 ${
                step === "verify"
                  ? "text-zinc-900 dark:text-zinc-100 font-semibold"
                  : "text-zinc-400 dark:text-zinc-600"
              }`}
            >
              <span className="w-5 h-5 border border-current flex items-center justify-center text-[11px]">
                2
              </span>
              Verification
            </span>
          </div>

          {step === "register" ? (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold tracking-tight">
                  Create your account
                </h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Enter your details below to register for a student profile.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. A.H.K. Lasindu Kumara"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-3.5 py-2.5 text-sm bg-transparent border outline-none transition-colors ${
                      errors.name && touched.name
                        ? "border-red-600 dark:border-red-500"
                        : "border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100"
                    }`}
                  />
                  {errors.name && touched.name && (
                    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                      {errors.name}
                    </p>
                  )}
                </div>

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
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimum 6 characters"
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
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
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
                  disabled={isRegistering}
                  className="w-full py-2.5 px-4 text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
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

              <div className="my-6 flex items-center gap-3 text-xs text-zinc-400 uppercase tracking-wider">
                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                Or register with
                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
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
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 mb-6 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Edit registration details
              </button>

              <div className="flex items-start gap-3.5 mb-6">
                <div className="w-10 h-10 border border-emerald-700 dark:border-emerald-500 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">
                    Verify your email address
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Enter the 6-digit activation code sent to{" "}
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {values.email}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifySubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2.5">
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
                        className={`h-12 sm:h-14 text-center font-mono text-lg font-semibold bg-transparent border outline-none transition-colors ${
                          otpError
                            ? "border-red-600 dark:border-red-500 text-red-600"
                            : "border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100"
                        }`}
                      />
                    ))}
                  </div>
                  {otpError && (
                    <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                      Please check the code and try again.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isActivating}
                  className="w-full py-2.5 px-4 text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isActivating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying Code...
                    </>
                  ) : (
                    "Verify & Activate Account"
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