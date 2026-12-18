"use client";

import React, { FC, useMemo } from "react";
import Link from "next/link";
import {
  AiOutlineDollar,
  AiOutlineShoppingCart,
  AiOutlineInbox,
  AiOutlineClockCircle,
  AiOutlineWarning,
  AiOutlineReload,
  AiOutlinePlus,
  AiOutlineCheckCircle,
  AiOutlineShopping,
  AiOutlineArrowRight,
} from "react-icons/ai";
import { FiEdit2 } from "react-icons/fi";
import {
  useGetOrderStatisticsQuery,
  useGetAllItemsQuery,
  useGetAllShopOrdersQuery,
} from "@/redux/features/shop/shopApi";
import Loader from "@/app/components/Loader/Loader";

interface ShopOrder {
  _id: string;
  totalAmount?: number;
  total?: number;
  status?: string;
  createdAt?: string;
}

interface ShopItem {
  _id: string;
  name: string;
  category?: string;
  stock?: number;
  price?: number;
}

const LOW_STOCK_THRESHOLD = 10;

const getOrderStatusBadge = (status?: string) => {
  const normalized = (status || "pending").toLowerCase();
  switch (normalized) {
    case "delivered":
    case "completed":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "cancelled":
    case "canceled":
    case "failed":
      return "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300";
    case "paid":
    case "processing":
    case "shipped":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300";
    default:
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
  }
};

const formatOrderDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const ShopDashboardPage: FC = () => {
  const {
    data: statsData,
    isLoading: isStatsLoading,
    isError: isStatsError,
    refetch: refetchStats,
  } = useGetOrderStatisticsQuery({}, { refetchOnMountOrArgChange: true });

  const {
    data: itemsData,
    isLoading: isItemsLoading,
    isError: isItemsError,
    refetch: refetchItems,
  } = useGetAllItemsQuery({}, { refetchOnMountOrArgChange: true });

  const {
    data: ordersData,
    isLoading: isOrdersLoading,
    isError: isOrdersError,
    refetch: refetchOrders,
  } = useGetAllShopOrdersQuery({}, { refetchOnMountOrArgChange: true });

  const orders: ShopOrder[] = useMemo(() => ordersData?.orders || [], [ordersData]);
  const items: ShopItem[] = useMemo(() => itemsData?.items || [], [itemsData]);

  // Derived KPI metrics
  const metrics = useMemo(() => {
    const totalRevenue = Number(statsData?.totalRevenue) || 0;
    const totalOrders = orders.length;
    const totalItems = items.length;
    const pendingOrders = orders.filter(
      (o) => (o.status || "").toLowerCase() === "pending"
    ).length;
    const deliveredOrders = orders.filter(
      (o) => (o.status || "").toLowerCase() === "delivered"
    ).length;
    const outOfStockCount = items.filter((i) => Number(i.stock ?? 0) <= 0).length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      totalRevenue,
      totalOrders,
      totalItems,
      pendingOrders,
      deliveredOrders,
      outOfStockCount,
      avgOrderValue,
    };
  }, [statsData, orders, items]);

  // Newest 5 orders
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      })
      .slice(0, 5);
  }, [orders]);

  // Lowest-stock items first (out of stock at the top)
  const lowStockItems = useMemo(() => {
    return items
      .filter((item) => Number(item.stock ?? 0) < LOW_STOCK_THRESHOLD)
      .sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
  }, [items]);

  const handleRefreshAll = () => {
    refetchStats();
    refetchItems();
    refetchOrders();
  };

  if (isStatsLoading || isItemsLoading || isOrdersLoading) {
    return <Loader />;
  }

  if (isStatsError && isItemsError && isOrdersError) {
    return (
      <div className="w-full p-4 sm:p-6">
        <div className="max-w-lg mx-auto rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-neutral-950 p-8 text-center shadow-sm">
          <div className="h-11 w-11 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-3">
            <AiOutlineWarning size={22} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Failed to load shop dashboard
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
            We couldn&apos;t fetch your store metrics and inventory data.
          </p>
          <button
            type="button"
            onClick={handleRefreshAll}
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
    <div className="w-full p-4 sm:p-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Shop Dashboard
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Overview of store revenue, recent orders, and inventory health.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <AiOutlineReload size={15} />
            Refresh
          </button>

          <Link
            href="/superadmin/Shop/add-item"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white transition-colors shadow-sm"
          >
            <AiOutlinePlus size={16} />
            Add New Item
          </Link>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Total Revenue
              </p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1.5 font-mono">
                $
                {metrics.totalRevenue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                Avg. ${metrics.avgOrderValue.toFixed(2)} / order
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-[#37a39a] flex items-center justify-center shrink-0">
              <AiOutlineDollar size={22} />
            </div>
          </div>
        </div>

        {/* Total Orders */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Total Orders
              </p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1.5">
                {metrics.totalOrders.toLocaleString()}
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                {metrics.deliveredOrders.toLocaleString()} delivered
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-[#4d62d9] flex items-center justify-center shrink-0">
              <AiOutlineShoppingCart size={22} />
            </div>
          </div>
        </div>

        {/* Total Items */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Catalog Items
              </p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1.5">
                {metrics.totalItems.toLocaleString()}
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                {metrics.outOfStockCount > 0
                  ? `${metrics.outOfStockCount} out of stock`
                  : "All items in stock"}
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <AiOutlineInbox size={22} />
            </div>
          </div>
        </div>

        {/* Pending Orders */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Pending Orders
              </p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-1.5">
                {metrics.pendingOrders.toLocaleString()}
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                {metrics.pendingOrders > 0
                  ? "Awaiting fulfillment"
                  : "All caught up"}
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <AiOutlineClockCircle size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Two-Column Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders Panel */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60">
            <div>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Recent Orders
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Latest {recentOrders.length} store transactions
              </p>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
              {metrics.totalOrders} total
            </span>
          </div>

          {recentOrders.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="h-11 w-11 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-400 flex items-center justify-center mb-2.5">
                <AiOutlineShoppingCart size={22} />
              </div>
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                No orders yet
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                New customer purchases will appear here automatically.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
              {recentOrders.map((order) => {
                const orderTotal = Number(order.totalAmount ?? order.total ?? 0);
                return (
                  <li
                    key={order._id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 font-mono">
                        #{order._id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                        {formatOrderDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold font-mono text-neutral-900 dark:text-neutral-100">
                        ${orderTotal.toFixed(2)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getOrderStatusBadge(
                          order.status
                        )}`}
                      >
                        {order.status || "pending"}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Low Stock Items Panel */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60">
            <div>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Low Stock Alerts
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Items with fewer than {LOW_STOCK_THRESHOLD} units remaining
              </p>
            </div>

            <Link
              href="/superadmin/Shop"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#37a39a] hover:underline"
            >
              Manage all
              <AiOutlineArrowRight size={13} />
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="h-11 w-11 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-400 flex items-center justify-center mb-2.5">
                <AiOutlineShopping size={22} />
              </div>
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                No items in catalog
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Add products to start tracking inventory levels.
              </p>
            </div>
          ) : lowStockItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="h-11 w-11 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5">
                <AiOutlineCheckCircle size={22} />
              </div>
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                Inventory looks healthy
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                All {items.length} items currently have sufficient stock.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
              {lowStockItems.slice(0, 5).map((item) => {
                const stock = Number(item.stock ?? 0);
                const isOut = stock <= 0;

                return (
                  <li
                    key={item._id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p
                        className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate"
                        title={item.name}
                      >
                        {item.name}
                      </p>
                      <span className="inline-block mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        {item.category || "Uncategorized"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isOut
                            ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {isOut ? "Out of stock" : `${stock} left`}
                      </span>

                      <Link
                        href={`/superadmin/Shop/edit-item/${item._id}`}
                        title={`Restock ${item.name}`}
                        aria-label={`Edit ${item.name}`}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-blue-600 dark:text-neutral-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-neutral-800 transition-colors"
                      >
                        <FiEdit2 size={15} />
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopDashboardPage;