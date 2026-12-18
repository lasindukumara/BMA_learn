"use client";

import React, { FC, FormEvent, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  AlertCircle,
  Check,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useUpdatePasswordMutation } from "@/redux/features/user/userApi";

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (
    err &&
    typeof err === "object" &&
    "data" in err &&
    err.data &&
    typeof err.data === "object" &&
    "message" in err.data &&
    typeof (err.data as { message?: unknown }).message === "string"
  ) {
    return (err.data as { message: string }).message;
  }
  return fallback;
};

interface PasswordRule {
  id: string;
  label: string;
  met: boolean;
}

const ChangePassword: FC = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [updatePassword, { isLoading }] = useUpdatePasswordMutation();

  const rules: PasswordRule[] = useMemo(
    () => [
      {
        id: "length",
        label: "At least 8 characters long",
        met: newPassword.length >= 8,
      },
      {
        id: "case",
        label: "Include uppercase and lowercase letters",
        met: /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword),
      },
      {
        id: "number",
        label: "Include at least one number",
        met: /\d/.test(newPassword),
      },
    ],
    [newPassword]
  );

  const allRulesMet = rules.every((rule) => rule.met);
  const isSameAsOld =
    oldPassword.length > 0 &&
    newPassword.length > 0 &&
    oldPassword === newPassword;
  const hasConfirmValue = confirmPassword.length > 0;
  const passwordsMatch = hasConfirmValue && newPassword === confirmPassword;
  const hasMismatch = hasConfirmValue && newPassword !== confirmPassword;
  const isDirty =
    oldPassword.length > 0 ||
    newPassword.length > 0 ||
    confirmPassword.length > 0;

  const canSubmit =
    oldPassword.length > 0 &&
    allRulesMet &&
    !isSameAsOld &&
    passwordsMatch &&
    !isLoading;

  const statusText = useMemo(() => {
    if (!isDirty) return "No changes entered";
    if (isSameAsOld) return "New password matches current";
    if (hasMismatch) return "Passwords do not match";
    if (newPassword.length > 0 && !allRulesMet) {
      return "Meet all password requirements";
    }
    if (!oldPassword) return "Enter your current password";
    if (!hasConfirmValue) return "Confirm your new password";
    return "Ready to update";
  }, [
    isDirty,
    isSameAsOld,
    hasMismatch,
    newPassword.length,
    allRulesMet,
    oldPassword,
    hasConfirmValue,
  ]);

  const resetForm = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOld(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const passwordChangeHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    if (!oldPassword) {
      toast.error("Please enter your current password.");
      return;
    }

    if (!allRulesMet) {
      toast.error("New password does not meet all requirements.");
      return;
    }

    if (isSameAsOld) {
      toast.error("New password must be different from your current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      await updatePassword({ oldPassword, newPassword }).unwrap();
      toast.success("Password changed successfully.");
      resetForm();
    } catch (err) {
      toast.error(
        getErrorMessage(err, "Failed to update password. Please try again.")
      );
    }
  };

  return (
    <div className="space-y-6 max-w-2xl text-zinc-900 dark:text-zinc-100">
      {/* Live Password Requirements Panel */}
      <div className="border border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
              Security Guidelines
            </p>
            <h3 className="mt-1 text-sm font-semibold tracking-tight">
              Password Requirements
            </h3>
          </div>
          <span className="w-8 h-8 shrink-0 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] flex items-center justify-center text-emerald-800 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </span>
        </div>

        <ul className="mt-3.5 pt-3.5 border-t border-zinc-300 dark:border-zinc-800 space-y-2">
          {rules.map((rule) => (
            <li
              key={rule.id}
              className="flex items-center gap-2 text-xs transition-colors"
            >
              {rule.met ? (
                <Check className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <Circle className="w-3.5 h-3.5 shrink-0 text-zinc-400 dark:text-zinc-600" />
              )}
              <span
                className={
                  rule.met
                    ? "text-emerald-900 dark:text-emerald-300 font-medium"
                    : "text-zinc-600 dark:text-zinc-400"
                }
              >
                {rule.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Password Form */}
      <form onSubmit={passwordChangeHandler} className="space-y-5">
        {/* Current Password */}
        <div>
          <label
            htmlFor="current-password"
            className="block text-[11px] font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2"
          >
            Current Password{" "}
            <span className="text-red-700 dark:text-red-400">*</span>
          </label>
          <div className="relative">
            <input
              id="current-password"
              type={showOld ? "text" : "password"}
              autoComplete="current-password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Enter your current password"
              className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white dark:bg-[#14171C] border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowOld((prev) => !prev)}
              aria-label={
                showOld ? "Hide current password" : "Show current password"
              }
              className="absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            >
              {showOld ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div>
          <label
            htmlFor="new-password"
            className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2"
          >
            <span>
              New Password{" "}
              <span className="text-red-700 dark:text-red-400">*</span>
            </span>
            {newPassword.length > 0 && (
              <span
                className={`text-[10px] ${
                  isSameAsOld
                    ? "text-red-700 dark:text-red-400"
                    : allRulesMet
                      ? "text-emerald-800 dark:text-emerald-400"
                      : "text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {isSameAsOld
                  ? "Matches current"
                  : allRulesMet
                    ? "Requirements met"
                    : `${rules.filter((r) => r.met).length}/${rules.length} met`}
              </span>
            )}
          </label>
          <div className="relative">
            <input
              id="new-password"
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter your new password"
              className={`w-full pl-3.5 pr-10 py-2.5 text-sm bg-white dark:bg-[#14171C] border text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors ${
                isSameAsOld
                  ? "border-red-600 dark:border-red-500"
                  : "border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? "Hide new password" : "Show new password"}
              className="absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            >
              {showNew ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {isSameAsOld && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-red-700 dark:text-red-400">
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>New password must differ from your current password.</span>
            </p>
          )}
        </div>

        {/* Confirm New Password */}
        <div>
          <label
            htmlFor="confirm-password"
            className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2"
          >
            <span>
              Confirm New Password{" "}
              <span className="text-red-700 dark:text-red-400">*</span>
            </span>
            {hasConfirmValue && (
              <span
                className={`text-[10px] ${
                  passwordsMatch
                    ? "text-emerald-800 dark:text-emerald-400"
                    : "text-red-700 dark:text-red-400"
                }`}
              >
                {passwordsMatch ? "Match" : "Mismatch"}
              </span>
            )}
          </label>
          <div className="relative">
            <input
              id="confirm-password"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              className={`w-full pl-3.5 pr-10 py-2.5 text-sm bg-white dark:bg-[#14171C] border text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors ${
                hasMismatch
                  ? "border-red-600 dark:border-red-500"
                  : "border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-100"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={
                showConfirm ? "Hide confirm password" : "Show confirm password"
              }
              className="absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            >
              {showConfirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {hasMismatch && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-red-700 dark:text-red-400">
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>Passwords do not match.</span>
            </p>
          )}
        </div>

        {/* Action Footer */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span
            className={`text-[11px] font-mono uppercase tracking-wider ${
              canSubmit
                ? "text-emerald-800 dark:text-emerald-400"
                : hasMismatch || isSameAsOld
                  ? "text-red-700 dark:text-red-400"
                  : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {statusText}
          </span>

          <div className="flex items-center gap-2.5">
            {isDirty && (
              <button
                type="button"
                disabled={isLoading}
                onClick={resetForm}
                className="px-4 py-2 text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                Clear
              </button>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium border transition-colors ${
                canSubmit
                  ? "cursor-pointer border-emerald-800 dark:border-emerald-500 bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  : "cursor-not-allowed opacity-50 border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isLoading ? "Updating..." : "Update Password"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
