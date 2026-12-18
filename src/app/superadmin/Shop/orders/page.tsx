"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AiOutlineSearch,
  AiOutlineEye,
  AiOutlineClose,
  AiOutlineLeft,
  AiOutlineRight,
  AiOutlineArrowUp,
  AiOutlineArrowDown,
  AiOutlineWarning,
  AiOutlineReload,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { FiEdit2 } from "react-icons/fi";
import {
  useGetAllShopOrdersQuery,
  useUpdateOrderStatusMutation,
} from "@/redux/features/shop/shopApi";
import Loader from "@/app/components/Loader/Loader";

type OrderStatus =
  | "pending"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

interface OrderUser {
  _id?: string;
  name?: string;
  email?: string;
}

interface ShopOrder {
  _id: string;
  userId?: string | OrderUser;
  user?: OrderUser;
  totalAmount?: number;
  total?: number;
  status?: string;
  createdAt?: string;
}

type SortField = "customer" | "total" | "status" | "createdAt";
type SortOrder = "asc" | "desc";

const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

const getCustomerInfo = (order: ShopOrder) => {
  const userObj =
    order.user && typeof order.user === "object"
      ? order.user
      : order.userId && typeof order.userId === "object"
      ? order.userId
      : null;

  if (userObj) {
    return {
      name: userObj.name || "Unknown Customer",
      email: userObj.email || "",
    };
  }

  return {
    name: typeof order.userId === "string" && order.userId ? order.userId : "N/A",
    email: "",
  };
};

const getOrderTotal = (order: ShopOrder): number =>
  Number(order.totalAmount ?? order.total ?? 0) || 0;

const getStatusBadgeClasses = (status?: string) => {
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
    case "processing":
      return "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300";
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

const AdminOrdersPage: FC = () => {
  const { data, isLoading, isFetching, error, refetch } =
    useGetAllShopOrdersQuery({}, { refetchOnMountOrArgChange: true });
  const [updateOrderStatus, { isLoading: isUpdating }] =
    useUpdateOrderStatusMutation();

  // Inline status editing state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Table states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Exit inline status edit on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isUpdating) {
        setEditingOrderId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isUpdating]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, rowsPerPage]);

  const allOrders: ShopOrder[] = useMemo(() => data?.orders || [], [data]);

  // Summary counts
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allOrders.length };
    allOrders.forEach((order) => {
      const key = (order.status || "pending").toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [allOrders]);

  // Filter & sort orders
  const processedOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = allOrders.filter((order) => {
      const normalizedStatus = (order.status || "pending").toLowerCase();
      const matchesStatus =
        statusFilter === "all" || normalizedStatus === statusFilter;

      if (!matchesStatus) return false;
      if (!query) return true;

      const customer = getCustomerInfo(order);
      return (
        order._id.toLowerCase().includes(query) ||
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        normalizedStatus.includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      let valA: string | number = "";
      let valB: string | number = "";

      if (sortField === "total") {
        valA = getOrderTotal(a);
        valB = getOrderTotal(b);
      } else if (sortField === "createdAt") {
        valA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        valB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      } else if (sortField === "customer") {
        valA = getCustomerInfo(a).name.toLowerCase();
        valB = getCustomerInfo(b).name.toLowerCase();
      } else {
        valA = (a.status || "pending").toLowerCase();
        valB = (b.status || "pending").toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [allOrders, searchQuery, statusFilter, sortField, sortOrder]);

  // Pagination slice
  const totalPages = Math.max(
    1,
    Math.ceil(processedOrders.length / rowsPerPage)
  );
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return processedOrders.slice(start, start + rowsPerPage);
  }, [processedOrders, currentPage, rowsPerPage]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return null;
    return sortOrder === "asc" ? (
      <AiOutlineArrowUp className="inline ml-1" size={13} />
    ) : (
      <AiOutlineArrowDown className="inline ml-1" size={13} />
    );
  };

  const handleStatusUpdate = async (
    orderId: string,
    currentStatus: string | undefined,
    newStatus: string
  ) => {
    if (newStatus === (currentStatus || "pending").toLowerCase()) {
      setEditingOrderId(null);
      return;
    }

    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus({ orderId, status: newStatus }).unwrap();
      toast.success("Order status updated successfully");
      setEditingOrderId(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return (
      <div className="w-full p-4 sm:p-6">
        <div className="max-w-lg mx-auto rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-neutral-950 p-8 text-center shadow-sm">
          <div className="h-11 w-11 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-3">
            <AiOutlineWarning size={22} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Error loading shop orders
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
            We couldn&apos;t fetch your store orders. Please try again.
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
    <div className="w-full p-4 sm:p-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Shop Orders Management
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            {allOrders.length} {allOrders.length === 1 ? "order" : "orders"}{" "}
            total
            {(statusCounts.pending || 0) > 0 &&
              ` • ${statusCounts.pending} pending`}
            {(statusCounts.delivered || 0) > 0 &&
              ` • ${statusCounts.delivered} delivered`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <AiOutlineReload
            size={15}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <AiOutlineSearch
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              size={17}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID, customer..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
            />
          </div>

          {/* Status Filter Select */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter orders by status"
            className="px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
          >
            <option value="all">All Statuses ({statusCounts.all || 0})</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label} ({statusCounts[s.value] || 0})
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          Showing {processedOrders.length} of {allOrders.length} orders
        </span>
      </div>

      {/* Orders Table Card */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <th className="py-3.5 px-4">Order ID</th>
                <th
                  onClick={() => handleSort("customer")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Customer {renderSortIcon("customer")}
                </th>
                <th
                  onClick={() => handleSort("total")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Total {renderSortIcon("total")}
                </th>
                <th
                  onClick={() => handleSort("status")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Status {renderSortIcon("status")}
                </th>
                <th
                  onClick={() => handleSort("createdAt")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Date {renderSortIcon("createdAt")}
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 text-sm">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-neutral-400">
                      <div className="h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center mb-3">
                        <AiOutlineShoppingCart size={24} />
                      </div>
                      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                        No orders found
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                        {searchQuery || statusFilter !== "all"
                          ? "Try adjusting your search or status filter."
                          : "Customer shop orders will appear here."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const customer = getCustomerInfo(order);
                  const orderTotal = getOrderTotal(order);
                  const currentStatus = (order.status || "pending").toLowerCase();
                  const isEditingThis = editingOrderId === order._id;
                  const isUpdatingThis = updatingOrderId === order._id;

                  return (
                    <tr
                      key={order._id}
                      className="hover:bg-neutral-50 dark:hover:bg-neutral-900/60 transition-colors"
                    >
                      {/* Order ID */}
                      <td
                        className="py-3.5 px-4 font-mono text-xs font-medium text-neutral-700 dark:text-neutral-300 whitespace-nowrap"
                        title={order._id}
                      >
                        #{order._id.slice(0, 8).toUpperCase()}
                      </td>

                      {/* Customer */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-neutral-900 dark:text-neutral-100 max-w-[220px] truncate">
                          {customer.name}
                        </div>
                        {customer.email && (
                          <div className="text-xs text-neutral-500 dark:text-neutral-400 max-w-[220px] truncate">
                            {customer.email}
                          </div>
                        )}
                      </td>

                      {/* Total */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                        ${orderTotal.toFixed(2)}
                      </td>

                      {/* Status / Inline Editor */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isEditingThis ? (
                          <div className="inline-flex items-center gap-1.5">
                            <select
                              value={currentStatus}
                              disabled={isUpdatingThis}
                              autoFocus
                              onChange={(e) =>
                                handleStatusUpdate(
                                  order._id,
                                  currentStatus,
                                  e.target.value
                                )
                              }
                              aria-label={`Change status for order ${order._id}`}
                              className="px-2.5 py-1 text-xs font-medium rounded-lg border border-[#37a39a] bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#37a39a]/40 disabled:opacity-50"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              disabled={isUpdatingThis}
                              onClick={() => setEditingOrderId(null)}
                              title="Cancel status edit"
                              aria-label="Cancel status edit"
                              className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                            >
                              <AiOutlineClose size={14} />
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClasses(
                              currentStatus
                            )}`}
                          >
                            {currentStatus === "pending" && (
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                            )}
                            {currentStatus}
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                        {formatOrderDate(order.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/superadmin/Shop/orders/${order._id}`}
                            title="View order details"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-neutral-700 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                          >
                            <AiOutlineEye size={15} />
                            View
                          </Link>

                          <button
                            type="button"
                            disabled={isUpdating && !isEditingThis}
                            onClick={() =>
                              setEditingOrderId(
                                isEditingThis ? null : order._id
                              )
                            }
                            title="Update order status"
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                              isEditingThis
                                ? "bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200"
                                : "bg-teal-50 text-[#37a39a] hover:bg-teal-100 dark:bg-teal-950/50 dark:hover:bg-teal-950/80"
                            }`}
                          >
                            <FiEdit2 size={13} />
                            {isEditingThis ? "Close" : "Status"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {processedOrders.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-sm text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4">
              <span>
                Page{" "}
                <strong className="text-neutral-900 dark:text-neutral-100">
                  {currentPage}
                </strong>{" "}
                of{" "}
                <strong className="text-neutral-900 dark:text-neutral-100">
                  {totalPages}
                </strong>
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <AiOutlineLeft size={16} />
                </button>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  aria-label="Next page"
                  className="p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <AiOutlineRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrdersPage;