"use client";

import React, { FC, useMemo } from "react";
import { BiBorderLeft } from "react-icons/bi";
import { PiUsersFourLight } from "react-icons/pi";
import { AiOutlineArrowUp, AiOutlineArrowDown } from "react-icons/ai";
import UserAnalytics from "../Analytics/UsersAnalytics";
import OrdersAnalytics from "../Analytics/OrdersAnalytics";
import AllInvoices from "../Order/AllInvoices";
import {
  useGetOrdersAnalyticsQuery,
  useGetUsersAnalyticsQuery,
} from "@/redux/features/analytics/analyticsApi";

type DashboardWidgetsProps = {
  open?: boolean;
  value?: number;
};

type ProgressRingProps = {
  value: number;
  isPositive: boolean;
  size?: number;
  strokeWidth?: number;
};

interface MonthlyComparison {
  currentMonth: number;
  previousMonth: number;
  percentChange: number;
}

const ProgressRing: FC<ProgressRingProps> = ({
  value,
  isPositive,
  size = 56,
  strokeWidth = 5,
}) => {
  const clamped = Math.min(Math.max(value, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-neutral-200 dark:stroke-neutral-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={`transition-all duration-500 ${
            isPositive
              ? "stroke-[#37a39a]"
              : "stroke-red-500 dark:stroke-red-400"
          }`}
        />
      </svg>
      <span className="absolute text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
        {Math.round(clamped)}%
      </span>
    </div>
  );
};

const computeMonthlyComparison = (
  months?: { month: string; count: number }[]
): MonthlyComparison | null => {
  if (!Array.isArray(months) || months.length === 0) return null;

  const lastTwo = months.slice(-2);
  const currentMonth = Number(lastTwo[lastTwo.length - 1]?.count) || 0;
  const previousMonth = lastTwo.length === 2 ? Number(lastTwo[0]?.count) || 0 : 0;

  let percentChange = 0;
  if (previousMonth > 0) {
    percentChange = ((currentMonth - previousMonth) / previousMonth) * 100;
  } else if (currentMonth > 0) {
    percentChange = 100;
  }

  return { currentMonth, previousMonth, percentChange };
};

const MetricCardSkeleton: FC = () => (
  <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm animate-pulse">
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-2.5 flex-1">
        <div className="h-9 w-9 rounded-lg bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-7 w-20 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-4 w-28 rounded bg-neutral-100 dark:bg-neutral-900" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="h-14 w-14 rounded-full bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-5 w-14 rounded-full bg-neutral-100 dark:bg-neutral-900" />
      </div>
    </div>
  </div>
);

const DashboardWidgets: FC<DashboardWidgetsProps> = () => {
  const { data: usersData, isLoading: usersLoading } =
    useGetUsersAnalyticsQuery({});
  const { data: ordersData, isLoading: ordersLoading } =
    useGetOrdersAnalyticsQuery({});

  const userCompare = useMemo(
    () => computeMonthlyComparison(usersData?.users?.last12Months),
    [usersData]
  );

  const ordersCompare = useMemo(
    () => computeMonthlyComparison(ordersData?.orders?.last12Months),
    [ordersData]
  );

  const renderGrowthBadge = (percentChange: number) => {
    const isPositive = percentChange >= 0;
    const formatted = `${isPositive ? "+" : "-"}${Math.abs(
      percentChange
    ).toFixed(1)}%`;

    return (
      <span
        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
          isPositive
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
            : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400"
        }`}
      >
        {isPositive ? (
          <AiOutlineArrowUp size={12} />
        ) : (
          <AiOutlineArrowDown size={12} />
        )}
        {formatted}
      </span>
    );
  };

  return (
    <div className="w-full min-h-screen p-4 sm:p-6 space-y-6">
      {/* Top Section: Users Analytics + Monthly KPI Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <UserAnalytics isDashboard={true} />
        </div>

        <div className="lg:col-span-4 flex flex-col justify-between gap-6">
          {/* Sales Obtained Card */}
          {ordersLoading ? (
            <MetricCardSkeleton />
          ) : (
            <div className="flex-1 flex flex-col justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-[#37a39a] mb-3">
                    <BiBorderLeft size={22} />
                  </div>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {(ordersCompare?.currentMonth ?? 0).toLocaleString()}
                  </p>
                  <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Sales Obtained
                  </p>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                    vs. {(ordersCompare?.previousMonth ?? 0).toLocaleString()}{" "}
                    last month
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2.5">
                  <ProgressRing
                    value={Math.abs(ordersCompare?.percentChange ?? 0)}
                    isPositive={(ordersCompare?.percentChange ?? 0) >= 0}
                  />
                  {ordersCompare &&
                    renderGrowthBadge(ordersCompare.percentChange)}
                </div>
              </div>
            </div>
          )}

          {/* New Users Card */}
          {usersLoading ? (
            <MetricCardSkeleton />
          ) : (
            <div className="flex-1 flex flex-col justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-[#4d62d9] mb-3">
                    <PiUsersFourLight size={22} />
                  </div>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {(userCompare?.currentMonth ?? 0).toLocaleString()}
                  </p>
                  <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mt-0.5">
                    New Users
                  </p>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                    vs. {(userCompare?.previousMonth ?? 0).toLocaleString()}{" "}
                    last month
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2.5">
                  <ProgressRing
                    value={Math.abs(userCompare?.percentChange ?? 0)}
                    isPositive={(userCompare?.percentChange ?? 0) >= 0}
                  />
                  {userCompare && renderGrowthBadge(userCompare.percentChange)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Orders Analytics + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <OrdersAnalytics isDashboard={true} />
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Recent Transactions
            </h2>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              Latest orders
            </span>
          </div>
          <AllInvoices isDashboard={true} />
        </div>
      </div>
    </div>
  );
};

export default DashboardWidgets;