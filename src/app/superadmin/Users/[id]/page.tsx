"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { format } from "timeago.js";
import {
  AiOutlineArrowLeft,
  AiOutlineMail,
  AiOutlineDelete,
  AiOutlineCopy,
  AiOutlineCheck,
  AiOutlineWarning,
  AiOutlineClose,
  AiOutlineReload,
  AiOutlineBook,
  AiOutlineShoppingCart,
  AiOutlineFileText,
  AiOutlineSafetyCertificate,
  AiOutlineCalendar,
  AiOutlineUser,
  AiOutlineDollar,
  AiOutlineEye,
} from "react-icons/ai";
import {
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useDeleteUserMutation,
} from "@/redux/features/user/userApi";
import { useGetAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import { useGetAllOrdersQuery } from "@/redux/features/orders/ordersApi";
import { useGetAllShopOrdersQuery } from "@/redux/features/shop/shopApi";
import Loader from "@/app/components/Loader/Loader";
import {
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";

type ActivityTab = "courses" | "invoices" | "shopOrders";

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
  { value: "superadmin", label: "Super Admin" },
];

const getRoleBadgeClasses = (role?: string) => {
  switch ((role || "user").toLowerCase()) {
    case "superadmin":
      return "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300";
    case "admin":
      return "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300";
    default:
      return "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300";
  }
};

const getOrderStatusBadge = (status?: string) => {
  switch ((status || "pending").toLowerCase()) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "cancelled":
      return "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300";
    case "refunded":
      return "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300";
    case "paid":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300";
    case "shipped":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300";
    default:
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
  }
};

const resolveAvatarUrl = (avatar?: string | { url?: string }): string => {
  if (!avatar) return "";
  if (typeof avatar === "string") return avatar;
  return avatar.url || "";
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const SuperAdminUserDetailPage: FC = () => {
  const router = useRouter();
  const params = useParams();
  const userId = Array.isArray(params?.id)
    ? params.id[0]
    : (params?.id as string | undefined);

  // Fetch user & related records using existing RTK Query endpoints
  const {
    data: usersData,
    isLoading: usersLoading,
    isFetching: usersFetching,
    error: usersError,
    refetch: refetchUsers,
  } = useGetAllUsersQuery({}, { refetchOnMountOrArgChange: true });

  const { data: coursesData, isLoading: coursesLoading } =
    useGetAllCoursesQuery({});
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery(
    {}
  );
  const { data: shopOrdersData, isLoading: shopOrdersLoading } =
    useGetAllShopOrdersQuery({});

  const [updateUserRole, { isLoading: isUpdatingRole }] =
    useUpdateUserRoleMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  // Local UI state
  const [activeTab, setActiveTab] = useState<ActivityTab>("courses");
  const [selectedRole, setSelectedRole] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Locate target user
  const user = useMemo(() => {
    if (!userId || !Array.isArray(usersData?.users)) return null;
    return usersData.users.find((u: any) => u._id === userId) || null;
  }, [usersData, userId]);

  useEffect(() => {
    if (user?.role) {
      setSelectedRole(user.role);
    }
    setAvatarError(false);
  }, [user?.role, user?._id]);

  // Close delete modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        setDeleteModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting]);

  // Fast O(1) course lookup map
  const courseMap = useMemo(() => {
    const map = new Map<string, any>();
    (coursesData?.courses || []).forEach((c: any) => {
      if (c?._id) map.set(c._id, c);
    });
    return map;
  }, [coursesData]);

  // Resolve enrolled courses from user.courses
  const enrolledCourses = useMemo(() => {
    if (!Array.isArray(user?.courses)) return [];
    return user.courses.map((entry: any, idx: number) => {
      const courseId =
        typeof entry === "string"
          ? entry
          : entry?.courseId || entry?._id || "";
      const course = courseMap.get(courseId);
      const pricing = getCoursePricing(course ?? {});
      return {
        id: courseId || `course-${idx}`,
        name: course?.name || "Course unavailable",
        price: pricing.amount,
        currency: pricing.currency,
        level: course?.level || "",
        ratings: Number(course?.ratings) || 0,
        exists: Boolean(course),
      };
    });
  }, [user, courseMap]);

  // Filter course orders for this user
  const userCourseOrders = useMemo(() => {
    if (!userId || !Array.isArray(ordersData?.orders)) return [];
    return ordersData.orders
      .filter((order: any) => {
        const orderUserId =
          typeof order.userId === "object" ? order.userId?._id : order.userId;
        return orderUserId === userId;
      })
      .map((order: any) => {
        const course = courseMap.get(order.courseId);
        const pricing = getCoursePricing(course ?? {});
        return {
          id: order._id,
          courseId: order.courseId,
          courseName: course?.name || "Course unavailable",
          price: pricing.amount,
          currency: pricing.currency,
          createdAt: order.createdAt,
        };
      })
      .sort((a: any, b: any) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });
  }, [ordersData, userId, courseMap]);

  // Filter shop orders for this user
  const userShopOrders = useMemo(() => {
    if (!userId || !Array.isArray(shopOrdersData?.orders)) return [];
    return shopOrdersData.orders
      .filter((order: any) => {
        const orderUserId =
          order.user?._id ||
          (typeof order.userId === "object" ? order.userId?._id : order.userId);
        return orderUserId === userId;
      })
      .sort((a: any, b: any) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });
  }, [shopOrdersData, userId]);

  // Total lifetime spend across courses + shop
  const totalSpent = useMemo(() => {
    const courseSpend = userCourseOrders.reduce(
      (sum: number, o: any) => sum + o.price,
      0
    );
    const shopSpend = userShopOrders.reduce(
      (sum: number, o: any) =>
        sum + (Number(o.totalAmount ?? o.total ?? 0) || 0),
      0
    );
    return courseSpend + shopSpend;
  }, [userCourseOrders, userShopOrders]);

  // Include current role in dropdown if it isn't one of the presets
  const roleOptions = useMemo(() => {
    const current = user?.role?.trim();
    if (
      current &&
      !ROLE_OPTIONS.some((r) => r.value.toLowerCase() === current.toLowerCase())
    ) {
      return [...ROLE_OPTIONS, { value: current, label: current }];
    }
    return ROLE_OPTIONS;
  }, [user?.role]);

  // Handlers
  const handleCopyId = async () => {
    if (!user?._id) return;
    try {
      await navigator.clipboard.writeText(user._id);
      setCopiedId(true);
      toast.success("User ID copied");
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      toast.error("Failed to copy User ID");
    }
  };

  const handleUpdateRole = async () => {
    if (!user?.email || !selectedRole || selectedRole === user.role) return;

    try {
      await updateUserRole({ email: user.email, role: selectedRole }).unwrap();
      toast.success(`Role updated to ${selectedRole}`);
      refetchUsers();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update user role.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!user?._id) return;
    try {
      await deleteUser(user._id).unwrap();
      toast.success("User deleted successfully");
      setDeleteModalOpen(false);
      router.push("/superadmin/Users");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete user.");
    }
  };

  if (usersLoading) {
    return <Loader />;
  }

  if (usersError || !user) {
    return (
      <div className="w-full p-4 sm:p-6">
        <div className="max-w-lg mx-auto rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-neutral-950 p-8 text-center shadow-sm">
          <div className="h-11 w-11 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-3">
            <AiOutlineWarning size={22} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            {usersError ? "Error loading user profile" : "User not found"}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-5">
            {usersError
              ? "We couldn't fetch user records from the server."
              : "No account matches the requested user ID."}
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/superadmin/Users"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <AiOutlineArrowLeft size={15} />
              Back to Users
            </Link>
            <button
              type="button"
              onClick={() => refetchUsers()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 transition-colors cursor-pointer"
            >
              <AiOutlineReload size={15} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const avatarUrl = resolveAvatarUrl(user.avatar);
  const showAvatar = Boolean(avatarUrl) && !avatarError;
  const roleUnchanged = !selectedRole || selectedRole === user.role;
  const activityLoading = coursesLoading || ordersLoading || shopOrdersLoading;

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/superadmin/Users"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-[#37a39a] transition-colors mb-2"
          >
            <AiOutlineArrowLeft size={14} />
            Back to Users
          </Link>

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              {user.name || "Unnamed User"}
            </h1>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getRoleBadgeClasses(
                user.role
              )}`}
            >
              {user.role || "user"}
            </span>
            {user.isVerified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <AiOutlineSafetyCertificate size={13} />
                Verified
              </span>
            )}
          </div>

          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Joined {formatDate(user.createdAt)}
            {user.createdAt && ` (${format(user.createdAt)})`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {user.email && (
            <a
              href={`mailto:${user.email}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
            >
              <AiOutlineMail size={15} />
              Email User
            </a>
          )}

          <button
            type="button"
            onClick={() => refetchUsers()}
            disabled={usersFetching}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <AiOutlineReload
              size={15}
              className={usersFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Enrolled Courses
            </p>
            <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1">
              {enrolledCourses.length}
            </p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-[#37a39a] flex items-center justify-center shrink-0">
            <AiOutlineBook size={20} />
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Course Invoices
            </p>
            <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1">
              {userCourseOrders.length}
            </p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-[#4d62d9] flex items-center justify-center shrink-0">
            <AiOutlineFileText size={20} />
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Shop Orders
            </p>
            <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1">
              {userShopOrders.length}
            </p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AiOutlineShoppingCart size={20} />
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Total Spend
            </p>
            <p className="text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-1">
              ${totalSpent.toFixed(2)}
            </p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <AiOutlineDollar size={20} />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Account Overview & Activity Tabs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Summary Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
              <div className="h-16 w-16 rounded-full overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-teal-50 dark:bg-teal-950/60 text-[#37a39a] flex items-center justify-center text-xl font-bold uppercase shrink-0">
                {showAvatar ? (
                  <img
                    src={avatarUrl}
                    alt={user.name}
                    onError={() => setAvatarError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.name?.charAt(0) || <AiOutlineUser size={26} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {user.name || "Unnamed User"}
                </h2>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 truncate">
                  {user.email || "No email on file"}
                </p>

                <div className="flex items-center gap-2 mt-2">
                  <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    ID: {user._id}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    title="Copy User ID"
                    className="p-1 rounded-md text-neutral-400 hover:text-[#37a39a] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    {copiedId ? (
                      <AiOutlineCheck size={14} className="text-emerald-500" />
                    ) : (
                      <AiOutlineCopy size={14} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 text-sm">
              <div className="flex items-center gap-2.5 text-neutral-600 dark:text-neutral-300">
                <AiOutlineCalendar
                  size={16}
                  className="text-neutral-400 shrink-0"
                />
                <span>
                  Created:{" "}
                  <strong className="text-neutral-900 dark:text-neutral-100">
                    {formatDate(user.createdAt)}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-neutral-600 dark:text-neutral-300">
                <AiOutlineSafetyCertificate
                  size={16}
                  className="text-neutral-400 shrink-0"
                />
                <span>
                  Account Status:{" "}
                  <strong className="text-neutral-900 dark:text-neutral-100">
                    {user.isVerified ? "Verified" : "Unverified"}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Activity Tabs Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden">
            {/* Tab Bar */}
            <div className="flex flex-wrap items-center gap-1 px-4 pt-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60">
              {[
                {
                  key: "courses" as ActivityTab,
                  label: "Enrolled Courses",
                  count: enrolledCourses.length,
                },
                {
                  key: "invoices" as ActivityTab,
                  label: "Course Invoices",
                  count: userCourseOrders.length,
                },
                {
                  key: "shopOrders" as ActivityTab,
                  label: "Shop Orders",
                  count: userShopOrders.length,
                },
              ].map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                      isActive
                        ? "border-[#37a39a] text-[#37a39a]"
                        : "border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        isActive
                          ? "bg-teal-50 dark:bg-teal-950/60 text-[#37a39a]"
                          : "bg-neutral-200/70 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            {activityLoading ? (
              <div className="p-6 space-y-3 animate-pulse">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-14 rounded-lg bg-neutral-100 dark:bg-neutral-900"
                  />
                ))}
              </div>
            ) : activeTab === "courses" ? (
              enrolledCourses.length === 0 ? (
                <div className="py-14 px-4 text-center text-neutral-500 dark:text-neutral-400">
                  <AiOutlineBook
                    size={28}
                    className="mx-auto mb-2 opacity-50"
                  />
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                    No enrolled courses
                  </p>
                  <p className="text-xs mt-0.5">
                    This user has not enrolled in any courses yet.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                  {enrolledCourses.map((course: any) => (
                    <li
                      key={course.id}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {course.name}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {course.level ? `${course.level} • ` : ""}
                          ID: <span className="font-mono">{course.id}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                          {formatCoursePrice(course.price, course.currency)}
                        </span>
                        {course.exists && (
                          <Link
                            href={`/superadmin/Courses/Edit.Course/${course.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                          >
                            <AiOutlineEye size={14} />
                            Course
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )
            ) : activeTab === "invoices" ? (
              userCourseOrders.length === 0 ? (
                <div className="py-14 px-4 text-center text-neutral-500 dark:text-neutral-400">
                  <AiOutlineFileText
                    size={28}
                    className="mx-auto mb-2 opacity-50"
                  />
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                    No course invoices found
                  </p>
                  <p className="text-xs mt-0.5">
                    Completed course purchases will appear here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                  {userCourseOrders.map((order: any) => (
                    <li
                      key={order.id}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {order.courseName}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                          <span className="font-mono">
                            #{String(order.id).slice(0, 8).toUpperCase()}
                          </span>{" "}
                          • {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <span className="text-sm font-mono font-semibold text-neutral-900 dark:text-neutral-100 shrink-0">
                        {formatCoursePrice(order.price, order.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              )
            ) : userShopOrders.length === 0 ? (
              <div className="py-14 px-4 text-center text-neutral-500 dark:text-neutral-400">
                <AiOutlineShoppingCart
                  size={28}
                  className="mx-auto mb-2 opacity-50"
                />
                <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  No shop orders found
                </p>
                <p className="text-xs mt-0.5">
                  Physical or store purchases by this user will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {userShopOrders.map((order: any) => {
                  const total =
                    Number(order.totalAmount ?? order.total ?? 0) || 0;
                  const status = (order.status || "pending").toLowerCase();

                  return (
                    <li
                      key={order._id}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium font-mono text-neutral-900 dark:text-neutral-100">
                          #{String(order._id).slice(0, 8).toUpperCase()}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {formatDate(order.createdAt)}
                          {Array.isArray(order.items) &&
                            ` • ${order.items.length} ${
                              order.items.length === 1 ? "item" : "items"
                            }`}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                          ${total.toFixed(2)}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getOrderStatusBadge(
                            status
                          )}`}
                        >
                          {status}
                        </span>
                        <Link
                          href={`/superadmin/Shop/orders/${order._id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                        >
                          <AiOutlineEye size={14} />
                          View
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right Sidebar: Superadmin Role & Danger Zone */}
        <div className="space-y-6">
          {/* Role & Access Control */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Role & Access Control
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Promote or demote this user&apos;s administrative privileges.
              </p>
            </div>

            <div>
              <label
                htmlFor="user-role-select"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Assigned Role
              </label>
              <select
                id="user-role-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
              >
                {roleOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                    {opt.value === user.role ? " (Current)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={isUpdatingRole || roleUnchanged}
              onClick={handleUpdateRole}
              className="w-full px-4 py-2.5 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm cursor-pointer"
            >
              {isUpdatingRole ? "Updating Role..." : "Update Role"}
            </button>
          </div>

          {/* Danger Zone */}
          <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-neutral-950 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-2">
              <AiOutlineWarning size={16} />
              Danger Zone
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Permanently delete this user account and revoke platform access.
              This action cannot be undone.
            </p>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setDeleteModalOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <AiOutlineDelete size={16} />
              Delete User Account
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && setDeleteModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
                <AiOutlineWarning size={22} />
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  Delete User Account
                </h2>
              </div>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
              >
                <AiOutlineClose size={18} />
              </button>
            </div>

            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">
              Are you sure you want to permanently delete{" "}
              <strong className="text-neutral-900 dark:text-neutral-100">
                {user.name}
              </strong>{" "}
              ({user.email})? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminUserDetailPage;