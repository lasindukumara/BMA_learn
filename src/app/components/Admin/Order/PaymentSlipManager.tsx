"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  AiOutlineSearch,
  AiOutlineCheck,
  AiOutlineClose,
  AiOutlineDelete,
  AiOutlineEye,
  AiOutlineExport,
  AiOutlineLeft,
  AiOutlineRight,
  AiOutlineWarning,
  AiOutlineFileText,
} from "react-icons/ai";
import {
  useGetAllPaymentSlipsQuery,
  useVerifyPaymentSlipMutation,
  useRejectPaymentSlipMutation,
  useDeletePaymentSlipMutation,
} from "@/redux/features/orders/ordersApi";
import { formatCoursePrice } from "@/app/utils/coursePricing";

interface PaymentSlip {
  _id: string;
  user?: {
    name?: string;
    email?: string;
  };
  course?: {
    name?: string;
  };
  promoCode?: string;
  amount: number;
  currency?: string;
  slipUrl: string;
  status: "pending" | "approved" | "rejected" | string;
  rejectionReason?: string;
  createdAt?: string;
}

type ModalState =
  | { type: "approve"; slip: PaymentSlip }
  | { type: "reject"; slip: PaymentSlip }
  | { type: "delete"; slip: PaymentSlip }
  | { type: "preview"; slip: PaymentSlip }
  | null;

const STATUS_TABS = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "All Slips", value: "" },
];

const QUICK_REJECTION_REASONS = [
  "Receipt image is blurry or unreadable.",
  "Paid amount does not match the course price.",
  "Transaction ID or date could not be verified.",
  "Duplicate or previously used payment slip.",
];

const PaymentSlipManager: FC = () => {
  // Filter, search & pagination states
  const [filterStatus, setFilterStatus] = useState<string>("pending");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);

  // Unified modal state
  const [modal, setModal] = useState<ModalState>(null);
  const [rejectionReason, setRejectionReason] = useState<string>("");
  const [previewImgError, setPreviewImgError] = useState<boolean>(false);

  // RTK Query hooks
  const { data, isLoading, isFetching, refetch } = useGetAllPaymentSlipsQuery(
    filterStatus,
    { refetchOnMountOrArgChange: true }
  );

  const [verifySlip, { isLoading: isVerifying }] = useVerifyPaymentSlipMutation();
  const [rejectSlip, { isLoading: isRejecting }] = useRejectPaymentSlipMutation();
  const [deleteSlip, { isLoading: isDeleting }] = useDeletePaymentSlipMutation();

  const isMutating = isVerifying || isRejecting || isDeleting;

  // Close active modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isMutating) {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMutating]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, searchQuery, rowsPerPage]);

  const closeModal = () => {
    setModal(null);
    setRejectionReason("");
    setPreviewImgError(false);
  };

  // Client-side search across fetched slips
  const filteredSlips: PaymentSlip[] = useMemo(() => {
    const slips: PaymentSlip[] = data?.slips || [];
    const query = searchQuery.trim().toLowerCase();
    if (!query) return slips;

    return slips.filter(
      (slip) =>
        slip.user?.name?.toLowerCase().includes(query) ||
        slip.user?.email?.toLowerCase().includes(query) ||
        slip.course?.name?.toLowerCase().includes(query) ||
        slip.promoCode?.toLowerCase().includes(query) ||
        slip._id?.toLowerCase().includes(query)
    );
  }, [data, searchQuery]);

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filteredSlips.length / rowsPerPage));
  const paginatedSlips = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredSlips.slice(start, start + rowsPerPage);
  }, [filteredSlips, currentPage, rowsPerPage]);

  // 1. Approve slip
  const handleConfirmApprove = async () => {
    if (modal?.type !== "approve") return;
    try {
      const res = await verifySlip(modal.slip._id).unwrap();
      if (res?.success !== false) {
        toast.success("Slip verified! Course access confirmed.");
        closeModal();
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Verification failed.");
    }
  };

  // 2. Reject slip
  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modal?.type !== "reject") return;
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }

    try {
      const res = await rejectSlip({
        id: modal.slip._id,
        reason: rejectionReason.trim(),
      }).unwrap();
      if (res?.success !== false) {
        toast.success("Slip rejected and temporary access revoked.");
        closeModal();
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to reject slip.");
    }
  };

  // 3. Delete slip record
  const handleConfirmDelete = async () => {
    if (modal?.type !== "delete") return;
    try {
      const res = await deleteSlip(modal.slip._id).unwrap();
      if (res?.success !== false) {
        toast.success(res?.message || "Slip log deleted.");
        closeModal();
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete slip record.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300";
      default:
        return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
    }
  };

  return (
    <div className="w-full p-4 sm:p-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Manual Payment Slips
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Review uploaded receipts, confirm permanent course access, or revoke
            invalid submissions.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="inline-flex flex-wrap bg-neutral-100 dark:bg-neutral-900 p-1 rounded-lg border border-neutral-200 dark:border-neutral-800 self-start">
          {STATUS_TABS.map((tab) => {
            const isActive = filterStatus === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilterStatus(tab.value)}
                className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-white dark:bg-neutral-800 text-[#37a39a] shadow-sm font-semibold"
                    : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Result Count Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="relative w-full sm:w-80">
          <AiOutlineSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            size={17}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search user, email, course, promo..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
          />
        </div>

        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {isLoading || isFetching
            ? "Syncing slips..."
            : `${filteredSlips.length} ${
                filteredSlips.length === 1 ? "slip" : "slips"
              } found`}
        </span>
      </div>

      {/* Main Card Container */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden">
        {isLoading || isFetching ? (
          /* Skeleton Loading Rows */
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800 p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 py-3 animate-pulse"
              >
                <div className="space-y-2 w-1/4">
                  <div className="h-3.5 bg-neutral-200 dark:bg-neutral-800 rounded w-3/4" />
                  <div className="h-3 bg-neutral-100 dark:bg-neutral-900 rounded w-1/2" />
                </div>
                <div className="h-3.5 bg-neutral-200 dark:bg-neutral-800 rounded w-1/4" />
                <div className="h-3.5 bg-neutral-200 dark:bg-neutral-800 rounded w-16" />
                <div className="h-6 bg-neutral-200 dark:bg-neutral-800 rounded-full w-20" />
                <div className="flex gap-2">
                  <div className="h-7 bg-neutral-200 dark:bg-neutral-800 rounded w-16" />
                  <div className="h-7 bg-neutral-200 dark:bg-neutral-800 rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : paginatedSlips.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center text-neutral-400 mb-3">
              <AiOutlineFileText size={24} />
            </div>
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              No payment slips found
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              {searchQuery
                ? "Try adjusting your search query."
                : "There are currently no slips under this status."}
            </p>
          </div>
        ) : (
          /* Data Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  <th className="py-3.5 px-4">User Info</th>
                  <th className="py-3.5 px-4">Course Info</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Receipt Proof</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 text-sm">
                {paginatedSlips.map((slip) => (
                  <tr
                    key={slip._id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-900/60 transition-colors"
                  >
                    {/* User Info */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-neutral-900 dark:text-neutral-100">
                        {slip.user?.name || "Deleted User"}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {slip.user?.email || "N/A"}
                      </div>
                    </td>

                    {/* Course Info */}
                    <td className="py-3.5 px-4">
                      <div
                        className="font-medium text-neutral-800 dark:text-neutral-200 max-w-[240px] truncate"
                        title={slip.course?.name}
                      >
                        {slip.course?.name || "Deleted Course"}
                      </div>
                      {slip.promoCode && (
                        <span className="inline-block mt-1 text-[11px] font-mono px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                          Promo: {slip.promoCode}
                        </span>
                      )}
                    </td>

                    {/* Paid Amount */}
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                      {formatCoursePrice(
                        Number(slip.amount || 0),
                        slip.currency || "USD",
                      )}
                    </td>

                    {/* Receipt Proof */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewImgError(false);
                            setModal({ type: "preview", slip });
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-teal-50 text-[#37a39a] hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-950/70 transition-colors cursor-pointer"
                        >
                          <AiOutlineEye size={15} />
                          Preview
                        </button>
                        <a
                          href={slip.slipUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open receipt in new tab"
                          className="p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                        >
                          <AiOutlineExport size={15} />
                        </a>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadge(
                          slip.status
                        )}`}
                      >
                        {slip.status === "pending" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                        )}
                        {slip.status}
                      </span>
                      {slip.rejectionReason && (
                        <p
                          className="text-xs text-red-600 dark:text-red-400 mt-1 max-w-[200px] truncate"
                          title={slip.rejectionReason}
                        >
                          {slip.rejectionReason}
                        </p>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {slip.status === "pending" && (
                          <>
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => setModal({ type: "approve", slip })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              <AiOutlineCheck size={14} />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => {
                                setRejectionReason("");
                                setModal({ type: "reject", slip });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              <AiOutlineClose size={14} />
                              Reject
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          disabled={isMutating}
                          title="Delete slip record"
                          onClick={() => setModal({ type: "delete", slip })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <AiOutlineDelete size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!isLoading && !isFetching && filteredSlips.length > 0 && (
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

      {/* ================= MODALS ================= */}

      {/* 1. APPROVE CONFIRMATION MODAL */}
      {modal?.type === "approve" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => !isVerifying && closeModal()}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
              Approve Payment Slip
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">
              Confirm payment of{" "}
              <strong className="text-neutral-900 dark:text-neutral-100">
                {formatCoursePrice(
                  Number(modal.slip.amount || 0),
                  modal.slip.currency || "USD",
                )}
              </strong>{" "}
              from{" "}
              <strong className="text-neutral-900 dark:text-neutral-100">
                {modal.slip.user?.name || "this user"}
              </strong>{" "}
              and permanently lock in access to{" "}
              <strong className="text-neutral-900 dark:text-neutral-100">
                {modal.slip.course?.name || "the course"}
              </strong>
              ?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isVerifying}
                onClick={closeModal}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isVerifying}
                onClick={handleConfirmApprove}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isVerifying ? "Approving..." : "Confirm Approval"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. REJECT MODAL */}
      {modal?.type === "reject" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => !isRejecting && closeModal()}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Reject Payment Slip
              </h2>
              <button
                type="button"
                disabled={isRejecting}
                onClick={closeModal}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
              >
                <AiOutlineClose size={18} />
              </button>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
              Provide a clear reason for{" "}
              <strong>{modal.slip.user?.name || "this user"}</strong>. This will
              immediately revoke temporary course access.
            </p>

            {/* Quick Reason Chips */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {QUICK_REJECTION_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRejectionReason(preset)}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-[#37a39a] hover:text-[#37a39a] transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <form onSubmit={handleConfirmReject} className="space-y-4">
              <textarea
                required
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Uploaded receipt is blurry or transaction date does not match..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
              />

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={isRejecting}
                  onClick={closeModal}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRejecting}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {isRejecting ? "Revoking..." : "Reject & Revoke Access"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. DELETE CONFIRMATION MODAL */}
      {modal?.type === "delete" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && closeModal()}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400 mb-2">
              <AiOutlineWarning size={22} />
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Delete Payment Slip Log
              </h2>
            </div>

            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-5">
              {modal.slip.status === "approved"
                ? "You are deleting an APPROVED historical log. Proceeding will NOT remove the user's course access."
                : "Deleting this pending/rejected slip will immediately terminate any active temporary access privileges."}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={closeModal}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Delete Record"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. RECEIPT PREVIEW LIGHTBOX MODAL */}
      {modal?.type === "preview" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-2xl rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Receipt Proof — {modal.slip.user?.name || "Unknown User"}
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {modal.slip.course?.name} • $
                  {formatCoursePrice(
                    Number(modal.slip.amount || 0),
                    modal.slip.currency || "USD",
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={modal.slip.slipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <AiOutlineExport size={14} />
                  Open Original
                </a>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                >
                  <AiOutlineClose size={18} />
                </button>
              </div>
            </div>

            <div className="p-4 bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center min-h-[300px] max-h-[75vh] overflow-auto">
              {!previewImgError ? (
                <img
                  src={modal.slip.slipUrl}
                  alt="Payment receipt slip"
                  onError={() => setPreviewImgError(true)}
                  className="max-w-full max-h-[68vh] object-contain rounded-lg shadow"
                />
              ) : (
                <div className="text-center py-10">
                  <AiOutlineFileText
                    size={40}
                    className="mx-auto text-neutral-400 mb-3"
                  />
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
                    Inline preview unavailable (file may be a PDF or restricted
                    document).
                  </p>
                  <a
                    href={modal.slip.slipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#37a39a] text-white hover:opacity-90 transition-opacity"
                  >
                    <AiOutlineExport size={16} />
                    Open Document in New Tab
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentSlipManager;