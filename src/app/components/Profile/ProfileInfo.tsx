"use client";

import React, { ChangeEvent, FC, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Camera,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  RotateCcw,
  Upload,
  User,
} from "lucide-react";
import avatarIcon from "../../../../public/avatar.webp";
import {
  useEditProfileMutation,
  useUpdateAvatarMutation,
} from "../../../redux/features/user/userApi";
import { useLoadUserQuery } from "../../../redux/features/api/apiSlice";

type Props = {
  avatar: string | null;
  user: any;
};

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

const ProfileInfo: FC<Props> = ({ avatar, user }) => {
  // Supports both wrapped `{ user: { ... } }` (from Profile.tsx) and flat user objects
  const currentUser = user?.user ?? user;
  const savedName = currentUser?.name || "";
  const email = currentUser?.email || "";

  const [name, setName] = useState(savedName);
  const [loadUser, setLoadUser] = useState(false);

  const [updateAvatar, { isLoading: isAvatarUpdating }] =
    useUpdateAvatarMutation();
  const [editProfile, { isLoading: isProfileSaving }] =
    useEditProfileMutation();

  const { refetch, isUninitialized } = useLoadUserQuery(undefined, {
    skip: !loadUser,
  });

  // Sync controlled input whenever Redux user data finishes refreshing
  useEffect(() => {
    setName(savedName);
  }, [savedName]);

  const triggerUserRefresh = () => {
    if (isUninitialized) {
      setLoadUser(true);
    } else {
      refetch();
    }
  };

  const imageHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input so re-selecting the same file still fires onChange
    e.target.value = "";

    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    const fileReader = new FileReader();
    fileReader.onload = async () => {
      if (
        fileReader.readyState === 2 &&
        typeof fileReader.result === "string"
      ) {
        try {
          await updateAvatar(fileReader.result).unwrap();
          toast.success("Avatar updated successfully.");
          triggerUserRefresh();
        } catch (err) {
          toast.error(getErrorMessage(err, "Failed to update avatar."));
        }
      }
    };
    fileReader.onerror = () => {
      toast.error("Could not read the selected image.");
    };
    fileReader.readAsDataURL(file);
  };

  const trimmedName = name.trim();
  const isDirty = trimmedName !== savedName.trim();
  const canSubmit = trimmedName.length > 0 && isDirty && !isProfileSaving;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trimmedName) {
      toast.error("Full name cannot be empty.");
      return;
    }
    if (!isDirty || isProfileSaving) return;

    try {
      await editProfile({ name: trimmedName }).unwrap();
      toast.success("Profile updated successfully.");
      triggerUserRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update profile."));
    }
  };

  const avatarSrc =
    (typeof currentUser?.avatar === "string"
      ? currentUser.avatar
      : currentUser?.avatar?.url) ||
    avatar ||
    avatarIcon;

  return (
    <div className="w-full max-w-2xl space-y-6 text-zinc-900 dark:text-zinc-100">
      {/* Section Header */}
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Profile Information
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Update your profile photo and personal details.
        </p>
      </div>

      {/* Avatar Card */}
      <section
        aria-labelledby="profile-photo-heading"
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 shadow-xs transition-colors"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Interactive Avatar Trigger */}
          <div className="relative shrink-0 self-start">
            <input
              type="file"
              id="avatar"
              className="sr-only peer"
              disabled={isAvatarUpdating}
              onChange={imageHandler}
              accept="image/png, image/jpg, image/jpeg, image/webp"
            />
            <label
              htmlFor="avatar"
              aria-label="Upload new profile photo"
              className={`group relative block rounded-full ring-2 ring-zinc-200 dark:ring-zinc-800 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 peer-focus-visible:ring-emerald-600 dark:peer-focus-visible:ring-emerald-400 transition-all ${
                isAvatarUpdating
                  ? "cursor-wait"
                  : "cursor-pointer hover:ring-emerald-600/70 dark:hover:ring-emerald-400/70"
              }`}
            >
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                <Image
                  src={avatarSrc}
                  alt={savedName ? `${savedName} avatar` : "User avatar"}
                  width={96}
                  height={96}
                  className={`w-full h-full object-cover transition-transform duration-200 ${
                    isAvatarUpdating
                      ? "opacity-50 scale-95"
                      : "group-hover:scale-105"
                  }`}
                />

                {/* Hover / Uploading Overlay */}
                <div
                  className={`absolute inset-0 flex items-center justify-center bg-zinc-950/50 text-white transition-opacity duration-200 ${
                    isAvatarUpdating
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {isAvatarUpdating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Camera className="w-5 h-5" />
                  )}
                </div>
              </div>

              {/* Corner Status Badge */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
              >
                {isAvatarUpdating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
              </span>
            </label>
          </div>

          {/* Avatar Info & Action */}
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <h3
                id="profile-photo-heading"
                className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 truncate"
              >
                {savedName || "Account Avatar"}
              </h3>
              {email && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                  {email}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="avatar"
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-100 shadow-2xs transition-all ${
                  isAvatarUpdating
                    ? "opacity-60 cursor-wait"
                    : "cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-600 active:scale-[0.98]"
                }`}
              >
                {isAvatarUpdating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
                    <span>Uploading photo...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                    <span>Change Photo</span>
                  </>
                )}
              </label>

              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                PNG, JPG, JPEG, or WEBP
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Profile Details Form Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 shadow-xs overflow-hidden"
      >
        <div className="p-5 sm:p-6 space-y-5">
          {/* Full Name Field */}
          <div className="space-y-2">
            <label
              htmlFor="profile-full-name"
              className="flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              <span>
                Full Name{" "}
                <span
                  aria-hidden="true"
                  className="text-red-600 dark:text-red-400"
                >
                  *
                </span>
              </span>
            </label>

            <div className="relative">
              <User
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500"
              />
              <input
                id="profile-full-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-zinc-950/60 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-600/20 dark:focus:ring-emerald-500/20 transition-all"
              />
            </div>

            {isDirty && trimmedName.length === 0 && (
              <p className="text-xs text-red-600 dark:text-red-400">
                Full name cannot be empty.
              </p>
            )}
          </div>

          {/* Email Address Field (Read-Only) */}
          <div className="space-y-2">
            <label
              htmlFor="profile-email"
              className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              <span>Email Address</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                <Lock className="w-3 h-3" />
                Read-only
              </span>
            </label>

            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500"
              />
              <input
                id="profile-email"
                type="email"
                readOnly
                value={email}
                className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-not-allowed focus:outline-none"
              />
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Your email address is linked to your account and cannot be
              changed.
            </p>
          </div>
        </div>

        {/* Form Footer / Action Bar */}
        <div className="px-5 py-4 sm:px-6 bg-zinc-50/80 dark:bg-zinc-900/90 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Live Save Status */}
          <div className="flex items-center gap-2 text-xs font-medium">
            {isDirty ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400"
                />
                <span className="text-amber-700 dark:text-amber-400">
                  Unsaved changes
                </span>
              </>
            ) : (
              <>
                <CheckCircle2
                  aria-hidden="true"
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                />
                <span className="text-zinc-500 dark:text-zinc-400">
                  All changes saved
                </span>
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 w-full sm:w-auto">
            {isDirty && (
              <button
                type="button"
                disabled={isProfileSaving}
                onClick={() => setName(savedName)}
                className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className={`inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900 transition-all ${
                canSubmit
                  ? "cursor-pointer bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 active:scale-[0.98]"
                  : "cursor-not-allowed bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-500 shadow-none"
              }`}
            >
              {isProfileSaving && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              )}
              <span>{isProfileSaving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProfileInfo;
