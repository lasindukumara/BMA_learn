"use client";

import React, { FC, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  AiOutlineArrowUp,
  AiOutlineArrowDown,
  AiOutlineUsergroupAdd,
  AiOutlineWarning,
  AiOutlineReload,
} from "react-icons/ai";
import { useGetUsersAnalyticsQuery } from "@/redux/features/analytics/analyticsApi";
import Loader, { SkeletonLoader } from "../../Loader/Loader";

type Props = {
  isDashboard?: boolean;
};

interface AnalyticsPoint {
  name: string;
  count: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

const CustomTooltip: FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
        {label}
      </p>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#4d62d9]" />
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          {payload[0].value.toLocaleString()}{" "}
          <span className="font-normal text-neutral-500 dark:text-neutral-400">
            {payload[0].value === 1 ? "user" : "users"}
          </span>
        </span>
      </div>
    </div>
  );
};

const UserAnalytics: FC<Props> = ({ isDashboard = false }) => {
  const { data, isLoading, isError, refetch } = useGetUsersAnalyticsQuery({});

  const analyticsData: AnalyticsPoint[] = useMemo(() => {
    const raw = data?.users?.last12Months;
    if (!Array.isArray(raw)) return [];
    return raw.map((item: { month: string; count: number }) => ({
      name: item.month,
      count: Number(item.count) || 0,
    }));
  }, [data]);

  const stats = useMemo(() => {
    if (analyticsData.length === 0) {
      return {
        total: 0,
        average: 0,
        latest: 0,
        growthPct: 0,
        peakMonth: "N/A",
        peakCount: 0,
      };
    }

    const total = analyticsData.reduce((sum, d) => sum + d.count, 0);
    const average = Math.round(total / analyticsData.length);
    const latest = analyticsData[analyticsData.length - 1]?.count ?? 0;
    const previous = analyticsData[analyticsData.length - 2]?.count ?? 0;

    const growthPct =
      previous > 0
        ? Math.round(((latest - previous) / previous) * 100)
        : latest > 0
        ? 100
        : 0;

    const peak = analyticsData.reduce(
      (max, curr) => (curr.count > max.count ? curr : max),
      analyticsData[0]
    );

    return {
      total,
      average,
      latest,
      growthPct,
      peakMonth: peak.name,
      peakCount: peak.count,
    };
  }, [analyticsData]);

  if (isLoading) {
    return isDashboard ? <SkeletonLoader /> : <Loader />;
  }

  if (isError || !data) {
    return (
      <div className={isDashboard ? "w-full h-full" : "w-full p-4 sm:p-6"}>
        <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-neutral-950 p-8 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="h-11 w-11 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
            <AiOutlineWarning size={22} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Failed to load user analytics
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
            We couldn&apos;t fetch the last 12 months of user growth data.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 transition-colors cursor-pointer"
          >
            <AiOutlineReload size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={isDashboard ? "w-full h-full" : "w-full p-4 sm:p-6"}>
      {/* Full-Page Header & KPI Cards */}
      {!isDashboard && (
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              Users Analytics
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              Last 12 months user registrations and audience growth trends.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Total Users (12M)
              </p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1">
                {stats.total.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Latest Month
              </p>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                  {stats.latest.toLocaleString()}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                    stats.growthPct >= 0
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400"
                  }`}
                >
                  {stats.growthPct >= 0 ? (
                    <AiOutlineArrowUp size={12} />
                  ) : (
                    <AiOutlineArrowDown size={12} />
                  )}
                  {Math.abs(stats.growthPct)}%
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Monthly Average
              </p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1">
                {stats.average.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Peak Month
              </p>
              <div className="flex items-baseline justify-between gap-2 mt-1">
                <span className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                  {stats.peakCount.toLocaleString()}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                  {stats.peakMonth}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Chart Card */}
      <div
        className={`rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm flex flex-col ${
          isDashboard ? "h-[34vh] min-h-[260px] p-4" : "p-5 sm:p-6"
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2
              className={`font-semibold text-neutral-900 dark:text-neutral-100 ${
                isDashboard ? "text-base" : "text-lg"
              }`}
            >
              {isDashboard ? "Users Analytics" : "Monthly User Registrations"}
            </h2>
            {isDashboard && (
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Last 12 months
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-300">
            <span className="h-2.5 w-2.5 rounded-full bg-[#4d62d9]" />
            <span>Users</span>
            {isDashboard && (
              <span className="ml-1 px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 font-semibold">
                {stats.total.toLocaleString()} total
              </span>
            )}
          </div>
        </div>

        {/* Chart Area */}
        {analyticsData.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 dark:text-neutral-500 min-h-[200px]">
            <AiOutlineUsergroupAdd size={36} className="mb-2 opacity-60" />
            <p className="text-sm">No user analytics data available yet.</p>
          </div>
        ) : (
          <div
            className={`w-full text-neutral-500 dark:text-neutral-400 ${
              isDashboard ? "flex-1 min-h-0" : "h-[380px]"
            }`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analyticsData}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4d62d9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#4d62d9" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  className="stroke-neutral-200 dark:stroke-neutral-800"
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "currentColor", fontSize: 12 }}
                  dy={8}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{ fill: "currentColor", fontSize: 12 }}
                />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{
                    stroke: "#4d62d9",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#4d62d9"
                  strokeWidth={2.5}
                  fill="url(#usersGradient)"
                  dot={{ r: 3, fill: "#4d62d9", strokeWidth: 0 }}
                  activeDot={{
                    r: 5,
                    fill: "#4d62d9",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserAnalytics;