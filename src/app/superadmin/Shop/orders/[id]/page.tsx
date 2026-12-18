"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AiOutlineArrowLeft,
  AiOutlineWarning,
  AiOutlineReload,
  AiOutlineCopy,
  AiOutlineCheck,
  AiOutlineMail,
  AiOutlineEnvironment,
  AiOutlineCreditCard,
  AiOutlineUser,
  AiOutlinePicture,
  AiOutlineShopping,
  AiOutlineClockCircle,
  AiOutlineCloseCircle,
  AiOutlineUnorderedList,
  AiOutlineTag,
} from "react-icons/ai";
import {
  useGetOrderByIdQuery,
  useUpdateOrderStatusMutation,
} from "@/redux/features/shop/shopApi";
import Loader from "@/app/components/Loader/Loader";

const ORDER_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
] as const;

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

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminOrderDetailPage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = use(params);

  const { data, isLoading, isFetching, error, refetch } = useGetOrderByIdQuery(
    id,
    { refetchOnMountOrArgChange: true }
  );
  const [updateOrderStatus, { isLoading: isUpdating }] =
    useUpdateOrderStatusMutation();

  const [selectedStatus, setSelectedStatus] = useState("");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success("Copied to clipboard");
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedStatus) {
      toast.error("Please select a status");
      return;
    }

    try {
      await updateOrderStatus({ orderId: id, status: selectedStatus }).unwrap();
      toast.success("Order status updated successfully");
      setSelectedStatus("");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update order status");
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (error || !data?.order) {
    return (
      <div className="w-full p-4 sm:p-6">
        <div className="max-w-lg mx-auto rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-neutral-950 p-8 text-center shadow-sm">
          <div className="h-11 w-11 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-3">
            <AiOutlineWarning size={22} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Error loading order details
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-5">
            This order could not be found or failed to load.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/Admin/Shop/orders"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <AiOutlineArrowLeft size={15} />
              Back to Orders
            </Link>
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
      </div>
    );
  }

  const { order } = data;
  const currentStatus = (order.status || "pending").toLowerCase();
  const orderTotal = Number(order.totalAmount ?? order.total ?? 0) || 0;
  const orderItems: any[] = Array.isArray(order.items) ? order.items : [];
  const statusHistory: any[] = Array.isArray(order.statusHistory)
    ? order.statusHistory
    : [];

  const totalUnits = orderItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  // Safely resolve populated user object vs string userId
  const customerObj =
    order.user && typeof order.user === "object"
      ? order.user
      : order.userId && typeof order.userId === "object"
      ? order.userId
      : null;

  const customerName =
    customerObj?.name ||
    (typeof order.userId === "string" ? order.userId : "N/A");
  const customerEmail = customerObj?.email || "";
  const customerId = customerObj?._id || "";

  const isSameStatus =
    Boolean(selectedStatus) && selectedStatus === currentStatus;

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/Admin/Shop/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-[#37a39a] transition-colors mb-2"
          >
            <AiOutlineArrowLeft size={14} />
            Back to Shop Orders
          </Link>

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              Order #{String(order._id).slice(0, 8).toUpperCase()}
            </h1>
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
          </div>

          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Placed on {formatDateTime(order.createdAt)} • {totalUnits}{" "}
            {totalUnits === 1 ? "unit" : "units"}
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

      {/* Two-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Overview Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-4">
              Order Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800/80">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Full Order ID
                </p>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="font-mono text-xs font-medium text-neutral-900 dark:text-neutral-100 break-all">
                    {order._id}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("orderId", String(order._id))}
                    title="Copy Order ID"
                    className="p-1 rounded-md text-neutral-400 hover:text-[#37a39a] hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedKey === "orderId" ? (
                      <AiOutlineCheck size={14} className="text-emerald-500" />
                    ) : (
                      <AiOutlineCopy size={14} />
                    )}
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800/80">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Total Amount
                </p>
                <p className="text-xl font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-0.5">
                  ${orderTotal.toFixed(2)}
                </p>
              </div>
            </div>

            {order.trackingNumber && (
              <div className="mt-4 p-3.5 rounded-lg bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-900/50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
                    <AiOutlineTag size={13} className="text-[#37a39a]" />
                    Tracking Number
                  </p>
                  <p className="font-mono text-sm font-semibold text-[#37a39a] mt-0.5 break-all">
                    {order.trackingNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy("tracking", String(order.trackingNumber))
                  }
                  title="Copy Tracking Number"
                  className="p-1.5 rounded-md text-[#37a39a] hover:bg-teal-100 dark:hover:bg-teal-900/40 transition-colors cursor-pointer shrink-0"
                >
                  {copiedKey === "tracking" ? (
                    <AiOutlineCheck size={16} />
                  ) : (
                    <AiOutlineCopy size={16} />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Order Items Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60">
              <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <AiOutlineShopping size={18} className="text-[#37a39a]" />
                Order Items
              </h2>
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                {orderItems.length}{" "}
                {orderItems.length === 1 ? "item" : "items"}
              </span>
            </div>

            {orderItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400">
                No items recorded for this order.
              </div>
            ) : (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {orderItems.map((item: any, index: number) => {
                  const itemData =
                    item.itemId && typeof item.itemId === "object"
                      ? item.itemId
                      : null;
                  const itemName =
                    item.itemName ||
                    itemData?.name ||
                    "Item no longer available";
                  const itemPrice =
                    Number(item.priceAtPurchase ?? itemData?.price ?? 0) || 0;
                  const quantity = Number(item.quantity ?? 1) || 0;
                  const itemImage =
                    itemData?.images?.[0]?.url ||
                    (typeof itemData?.image === "string"
                      ? itemData.image
                      : itemData?.image?.url) ||
                    "";
                  const itemKey = itemData?._id || `item-${index}`;
                  const showImage = Boolean(itemImage) && !failedImages[itemKey];

                  return (
                    <li
                      key={itemKey}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40 transition-colors"
                    >
                      <div className="h-16 w-16 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 overflow-hidden flex items-center justify-center shrink-0">
                        {showImage ? (
                          <img
                            src={itemImage}
                            alt={itemName}
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [itemKey]: true,
                              }))
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <AiOutlinePicture
                            size={22}
                            className="text-neutral-400"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                            {itemName}
                          </h3>
                          {!itemData && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400">
                              Deleted from catalog
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          Qty:{" "}
                          <strong className="text-neutral-700 dark:text-neutral-300">
                            {quantity}
                          </strong>{" "}
                          × ${itemPrice.toFixed(2)}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold font-mono text-neutral-900 dark:text-neutral-100">
                          ${(itemPrice * quantity).toFixed(2)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60">
              <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                Order Total
              </span>
              <span className="text-lg font-bold font-mono text-neutral-900 dark:text-neutral-100">
                ${orderTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Status History Timeline */}
          {statusHistory.length > 0 && (
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-2 mb-5">
                <AiOutlineClockCircle size={16} />
                Status History
              </h2>

              <ol className="relative border-l border-neutral-200 dark:border-neutral-800 ml-2.5 space-y-5">
                {statusHistory.map((entry: any, index: number) => {
                  const histStatus = (entry.status || "pending").toLowerCase();
                  return (
                    <li key={index} className="pl-6 relative">
                      <span className="absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full bg-white dark:bg-neutral-950 border-2 border-[#37a39a]" />
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClasses(
                            histStatus
                          )}`}
                        >
                          {histStatus}
                        </span>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                          {formatDateTime(entry.timestamp)}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-1.5">
                          {entry.note}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Cancellation Details Card */}
          {currentStatus === "cancelled" &&
            (order.cancellationReason ||
              order.additionalNotes ||
              order.cancelledAt) && (
              <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/25 p-5 sm:p-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-red-700 dark:text-red-400 flex items-center gap-2 mb-4">
                  <AiOutlineCloseCircle size={17} />
                  Cancellation Details
                </h2>

                <div className="space-y-3 text-sm">
                  {order.cancellationReason && (
                    <div>
                      <p className="text-xs text-red-600/80 dark:text-red-400/80">
                        Reason
                      </p>
                      <p className="font-medium text-red-900 dark:text-red-200 mt-0.5">
                        {order.cancellationReason}
                      </p>
                    </div>
                  )}
                  {order.additionalNotes && (
                    <div>
                      <p className="text-xs text-red-600/80 dark:text-red-400/80">
                        Additional Notes
                      </p>
                      <p className="text-red-900 dark:text-red-200 mt-0.5">
                        {order.additionalNotes}
                      </p>
                    </div>
                  )}
                  {order.cancelledAt && (
                    <div>
                      <p className="text-xs text-red-600/80 dark:text-red-400/80">
                        Cancelled At
                      </p>
                      <p className="text-red-900 dark:text-red-200 mt-0.5">
                        {formatDateTime(order.cancelledAt)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Update Status Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              Update Status
            </h2>

            <div className="space-y-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Select new order status"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
              >
                <option value="">Select new status...</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                    {s.value === currentStatus ? " (Current)" : ""}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={isUpdating || !selectedStatus || isSameStatus}
                className="w-full px-4 py-2.5 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm cursor-pointer"
              >
                {isUpdating ? "Updating..." : "Update Status"}
              </button>
            </div>
          </div>

          {/* Customer Information Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-2">
              <AiOutlineUser size={15} />
              Customer
            </h2>

            <div className="space-y-2.5 text-sm">
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Name
                </p>
                <p className="font-medium text-neutral-900 dark:text-neutral-100">
                  {customerName}
                </p>
              </div>

              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Email
                </p>
                {customerEmail ? (
                  <a
                    href={`mailto:${customerEmail}`}
                    className="inline-flex items-center gap-1.5 font-medium text-[#37a39a] hover:underline break-all"
                  >
                    <AiOutlineMail size={14} className="shrink-0" />
                    {customerEmail}
                  </a>
                ) : (
                  <p className="text-neutral-500 dark:text-neutral-400">N/A</p>
                )}
              </div>
            </div>
          </div>

          {/* Shipping Address Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-2">
              <AiOutlineEnvironment size={15} />
              Shipping Address
            </h2>

            {order.shippingAddress ? (
              <div className="text-sm text-neutral-700 dark:text-neutral-300 space-y-1">
                {order.shippingAddress.addressType && (
                  <span className="inline-block mb-1 px-2 py-0.5 rounded text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                    {order.shippingAddress.addressType}
                  </span>
                )}
                <p className="font-medium text-neutral-900 dark:text-neutral-100">
                  {order.shippingAddress.address1}
                </p>
                {order.shippingAddress.address2 && (
                  <p>{order.shippingAddress.address2}</p>
                )}
                <p>
                  {[order.shippingAddress.city, order.shippingAddress.zipCode]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {order.shippingAddress.country && (
                  <p>{order.shippingAddress.country}</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No shipping address provided.
              </p>
            )}
          </div>

          {/* Payment Information Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-2">
              <AiOutlineCreditCard size={15} />
              Payment
            </h2>

            <div className="space-y-2.5 text-sm">
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Method
                </p>
                <p className="font-medium text-neutral-900 dark:text-neutral-100 capitalize">
                  {order.payment_info?.method || "N/A"}
                </p>
              </div>

              {order.payment_info?.transactionId && (
                <div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Transaction ID
                  </p>
                  <div className="flex items-start justify-between gap-2 mt-0.5">
                    <span className="font-mono text-xs text-neutral-800 dark:text-neutral-200 break-all">
                      {order.payment_info.transactionId}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          "txnId",
                          String(order.payment_info.transactionId)
                        )
                      }
                      title="Copy Transaction ID"
                      className="p-1 rounded-md text-neutral-400 hover:text-[#37a39a] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedKey === "txnId" ? (
                        <AiOutlineCheck
                          size={14}
                          className="text-emerald-500"
                        />
                      ) : (
                        <AiOutlineCopy size={14} />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-sm space-y-2.5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              Quick Actions
            </h2>

            <Link
              href="/superadmin/Shop/orders"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <AiOutlineUnorderedList size={15} />
              View All Orders
            </Link>

            {customerId && (
              <Link
                href={`/superadmin/Users/${customerId}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <AiOutlineUser size={15} />
                View Customer Profile
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetailPage;