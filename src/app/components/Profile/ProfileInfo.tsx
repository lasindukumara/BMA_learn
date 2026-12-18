import React, { FC, useEffect, useState } from "react";
import Image from "next/image";
import { AiOutlineCamera } from "react-icons/ai";
import avatarIcon from "../../../../public/avatar.webp";
import { styles } from "../../../../src/app/styles/style";
import {
  useEditProfileMutation,
  useUpdateAvatarMutation,
} from "../../../redux/features/user/userApi";
import { useLoadUserQuery } from "../../../redux/features/api/apiSlice";
import toast from "react-hot-toast";

type Props = {
  avatar: string | null;
  user: any;
};

const ProfileInfo: FC<Props> = ({ avatar, user }) => {
  const [name, setName] = useState(user?.name || "");
  const [updateAvatar, { isSuccess, error }] = useUpdateAvatarMutation();
  const [loadUser, setLoadUser] = useState(false);
  const [editProfile, { isSuccess: isEditSuccess, error: Editerror }] =
    useEditProfileMutation();

  const { data: refreshedUser } = useLoadUserQuery(undefined, {
    skip: !loadUser,
  });

  const imageHandler = async (e: any) => {
    const fileReader = new FileReader();
    fileReader.onload = () => {
      if (
        fileReader.readyState === 2 &&
        typeof fileReader.result === "string"
      ) {
        const avatar = fileReader.result;
        updateAvatar(avatar);
        refreshedUser();
      }
    };
    fileReader.readAsDataURL(e.target.files[0]);
  };

  useEffect(() => {
    if (isSuccess || isEditSuccess) {
      setLoadUser(true);
    }

    if (error || Editerror) {
      console.log(error || Editerror);
    }
  }, [isSuccess, isEditSuccess, error, Editerror]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (name !== "") {
      try {
        await editProfile({
          name,
        }).unwrap();
        toast.success("Profile updated successfully");
      } catch (error) {
        toast.error("Failed to update profile");
      }
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Avatar Section */}
      <div className="flex justify-center">
        <div className="relative group">
          <label htmlFor="avatar" className="cursor-pointer">
            <Image
              src={user?.avatar?.url || avatar || avatarIcon}
              alt="User Avatar"
              width={120}
              height={120}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700 transition-all group-hover:border-blue-500"
            />
            <div className="absolute bottom-0 right-0 w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-all group-hover:scale-110">
              <AiOutlineCamera size={18} className="text-white sm:w-5 sm:h-5" />
            </div>
          </label>
          <input
            type="file"
            id="avatar"
            className="hidden"
            onChange={imageHandler}
            accept="image/png, image/jpg, image/jpeg, image/webp"
          />
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-5 sm:space-y-6">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Full Name
          </label>
          <input
            type="text"
            className="w-full px-3 sm:px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
            required
            defaultValue={user.user.name || ""}
            placeholder="Enter your full name"
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Email Address */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Email Address
          </label>
          <input
            type="email"
            readOnly
            className="w-full px-3 sm:px-4 py-2.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 dark:text-slate-400 cursor-not-allowed text-sm sm:text-base"
            value={user.user.email || ""}
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Email cannot be changed
          </p>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileInfo;
