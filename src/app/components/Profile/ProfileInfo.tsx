"use client";

import React, { ChangeEvent, FC, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { Camera, Loader2, Lock, Upload } from "lucide-react";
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
    <div className="space-y-6 max-w-2xl text-zinc-900 dark:text-zinc-100">
      {/* Avatar Strip */}
      <div className="border border-zinc-300 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#111318] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
        <div className="relative shrink-0 self-start">
          <label
            htmlFor="avatar"
            className={`block relative group ${
              isAvatarUpdating ? "cursor-wait" : "cursor-pointer"
            }`}
          >
            <Image
              src={avatarSrc}
              alt={savedName ? `${savedName} avatar` : "User avatar"}
              width={96}
              height={96}
              className="w-20 h-20 sm:w-24 sm:h-24 object-cover border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] group-hover:border-zinc-900 dark:group-hover:border-zinc-200 transition-colors"
            />
            <span className="absolute -bottom-px -right-px w-8 h-8 border border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center transition-colors">
              {isAvatarUpdating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
            </span>
          </label>
          <input
            type="file"
            id="avatar"
            className="hidden"
            disabled={isAvatarUpdating}
            onChange={imageHandler}
            accept="image/png, image/jpg, image/jpeg, image/webp"
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 dark:text-emerald-400">
            Profile Photo
          </p>
          <h3 className="mt-1 text-sm font-semibold tracking-tight truncate">
            {savedName || "Account Avatar"}
          </h3>
          <p className="mt-1 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
            Accepted formats: PNG, JPG, JPEG, WEBP
          </p>
          <label
            htmlFor="avatar"
            className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-800 dark:text-zinc-200 transition-colors ${
              isAvatarUpdating
                ? "opacity-60 cursor-wait"
                : "cursor-pointer hover:border-zinc-900 dark:hover:border-zinc-200"
            }`}
          >
            {isAvatarUpdating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                <span>Change Photo</span>
              </>
            )}
          </label>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Full Name */}
        <div>
          <label
            htmlFor="profile-full-name"
            className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2"
          >
            <span>
              Full Name <span className="text-red-700 dark:text-red-400">*</span>
            </span>
          </label>
          <input
            id="profile-full-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#14171C] border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-colors"
          />
        </div>

        {/* Email Address */}
        <div>
          <label
            htmlFor="profile-email"
            className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2"
          >
            <span>Email Address</span>
            <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400">
              <Lock className="w-3 h-3" />
              Read-only
            </span>
          </label>
          <input
            id="profile-email"
            type="email"
            readOnly
            value={email}
            className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F4F3EF] dark:bg-[#111318] border border-zinc-300 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-not-allowed outline-none"
          />
          <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            Your email address cannot be changed.
          </p>
        </div>

        {/* Action Footer */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span
            className={`text-[11px] font-mono uppercase tracking-wider ${
              isDirty
                ? "text-emerald-800 dark:text-emerald-400"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {isDirty ? "Unsaved changes" : "All changes saved"}
          </span>

          <div className="flex items-center gap-2.5">
            {isDirty && (
              <button
                type="button"
                disabled={isProfileSaving}
                onClick={() => setName(savedName)}
                className="px-4 py-2 text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#14171C] text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                Reset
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
