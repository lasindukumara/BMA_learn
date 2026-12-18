"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import {
  AiOutlineMail,
  AiOutlineSearch,
  AiOutlineDownload,
  AiOutlineLeft,
  AiOutlineRight,
  AiOutlineArrowUp,
  AiOutlineArrowDown,
} from "react-icons/ai";
import { format } from "timeago.js";
import {
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";
import { useGetAllOrdersQuery } from "@/redux/features/orders/ordersApi";
import { useGetAllUsersQuery } from "@/redux/features/user/userApi";
import { useGetAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import { SkeletonLoader } from "../../Loader/Loader";

type Props = {
  isDashboard?: boolean;
};

interface InvoiceRow {
  id: string;
  userName: string;
  userEmail: string;
  title: string;
  priceValue: number;
  priceFormatted: string;
  createdAtRaw: number;
  createdAtFormatted: string;
}

type SortField = "userName" | "userEmail" | "title" | "priceValue" | "createdAtRaw";
type SortOrder = "asc" | "desc";

const AllInvoices: FC<Props> = ({ isDashboard = false }) => {
  const { isLoading: ordersLoading, data: ordersData } = useGetAllOrdersQuery({});
  const { isLoading: usersLoading, data: usersData } = useGetAllUsersQuery({});
  const { isLoading: coursesLoading, data: coursesData } = useGetAllCoursesQuery({});

  // Table states
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAtRaw");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Reset pagination on filter/size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, rowsPerPage]);

  // Build normalized rows using O(1) lookup maps
  const allRows: InvoiceRow[] = useMemo(() => {
    if (!ordersData?.orders) return [];

    const userMap = new Map<string, any>(
      (usersData?.users || []).map((u: any) => [u._id, u])
    );
    const courseMap = new Map<string, any>(
      (coursesData?.courses || []).map((c: any) => [c._id, c])
    );

    return ordersData.orders.map((item: any) => {
      const user = userMap.get(item.userId);
      const course = courseMap.get(item.courseId);
      const pricing = getCoursePricing(course ?? {});
      const numericPrice = pricing.amount;

      return {
        id: item._id,
        userName: user?.name || "N/A",
        userEmail: user?.email || "N/A",
        title: course?.name || "N/A",
        priceValue: numericPrice,
        priceFormatted: formatCoursePrice(numericPrice, pricing.currency),
        createdAtRaw: item.createdAt ? new Date(item.createdAt).getTime() : 0,
        createdAtFormatted: item.createdAt ? format(item.createdAt) : "N/A",
      };
    });
  }, [ordersData, usersData, coursesData]);

  // Filter & sort rows
  const processedRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? allRows.filter(
          (row) =>
            row.id.toLowerCase().includes(query) ||
            row.userName.toLowerCase().includes(query) ||
            row.userEmail.toLowerCase().includes(query) ||
            row.title.toLowerCase().includes(query) ||
            row.priceFormatted.toLowerCase().includes(query)
        )
      : allRows;

    return [...filtered].sort((a, b) => {
      const valA =
        typeof a[sortField] === "string"
          ? (a[sortField] as string).toLowerCase()
          : a[sortField];
      const valB =
        typeof b[sortField] === "string"
          ? (b[sortField] as string).toLowerCase()
          : b[sortField];

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [allRows, searchQuery, sortField, sortOrder]);

  // Pagination (skip slicing in dashboard mode so it scrolls smoothly within 35vh)
  const totalPages = Math.max(1, Math.ceil(processedRows.length / rowsPerPage));
  const visibleRows = useMemo(() => {
    if (isDashboard) return processedRows;
    const start = (currentPage - 1) * rowsPerPage;
    return processedRows.slice(start, start + rowsPerPage);
  }, [isDashboard, processedRows, currentPage, rowsPerPage]);

  // Selection helpers
  const allOnPageSelected =
    visibleRows.length > 0 &&
    visibleRows.every((r) => selectedIds.includes(r.id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !visibleRows.some((r) => r.id === id))
      );
    } else {
      const pageIds = visibleRows.map((r) => r.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Sort handler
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

  // CSV Export (replaces MUI GridToolbar export)
  const handleExportCSV = () => {
    const rowsToExport =
      selectedIds.length > 0
        ? processedRows.filter((r) => selectedIds.includes(r.id))
        : processedRows;

    const escapeCSV = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const headers = ["ID", "Name", "Email", "Course Title", "Price", "Created At"];
    const csvLines = [
      headers.join(","),
      ...rowsToExport.map((r) =>
        [
          r.id,
          r.userName,
          r.userEmail,
          r.title,
          r.priceFormatted,
          r.createdAtFormatted,
        ]
          .map(escapeCSV)
          .join(",")
      ),
    ];

    const blob = new Blob([csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (ordersLoading || usersLoading || coursesLoading) {
    return <SkeletonLoader />;
  }

  return (
    <div className={isDashboard ? "w-full" : "w-full p-4 sm:p-6"}>
      {/* Full-Page Toolbar */}
      {!isDashboard && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              All Invoices
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              {processedRows.length}{" "}
              {processedRows.length === 1 ? "transaction" : "transactions"}
              {selectedIds.length > 0 && ` • ${selectedIds.length} selected`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <AiOutlineSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                size={17}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, course..."
                className="w-full sm:w-64 pl-9 pr-4 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Export CSV Button */}
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={processedRows.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <AiOutlineDownload size={17} />
              {selectedIds.length > 0
                ? `Export Selected (${selectedIds.length})`
                : "Export CSV"}
            </button>
          </div>
        </div>
      )}

      {/* Table Wrapper */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden shadow-sm">
        <div
          className={`overflow-x-auto ${
            isDashboard ? "max-h-[35vh] overflow-y-auto" : ""
          }`}
        >
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800">
              <tr className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {!isDashboard && (
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all invoices on page"
                      className="h-4 w-4 rounded border-neutral-300 dark:border-neutral-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                )}

                <th className="py-3.5 px-4">ID</th>

                <th
                  onClick={() => handleSort("userName")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Name {renderSortIcon("userName")}
                </th>

                {!isDashboard && (
                  <>
                    <th
                      onClick={() => handleSort("userEmail")}
                      className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                    >
                      Email {renderSortIcon("userEmail")}
                    </th>
                    <th
                      onClick={() => handleSort("title")}
                      className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                    >
                      Course Title {renderSortIcon("title")}
                    </th>
                  </>
                )}

                <th
                  onClick={() => handleSort("priceValue")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Price {renderSortIcon("priceValue")}
                </th>

                <th
                  onClick={() => handleSort("createdAtRaw")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Created At {renderSortIcon("createdAtRaw")}
                </th>

                <th className="py-3.5 px-4 text-right">Email</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 text-sm">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={isDashboard ? 5 : 8}
                    className="py-10 text-center text-neutral-500 dark:text-neutral-400"
                  >
                    No invoices found.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const isSelected = selectedIds.includes(row.id);

                  return (
                    <tr
                      key={row.id}
                      className={`h-[52px] transition-colors ${
                        isSelected
                          ? "bg-blue-50/60 dark:bg-blue-950/30"
                          : "hover:bg-neutral-50 dark:hover:bg-neutral-900/60"
                      }`}
                    >
                      {!isDashboard && (
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectRow(row.id)}
                            aria-label={`Select invoice ${row.id}`}
                            className="h-4 w-4 rounded border-neutral-300 dark:border-neutral-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                      )}

                      <td
                        className="py-3 px-4 font-mono text-xs text-neutral-500 dark:text-neutral-400 max-w-[110px] truncate"
                        title={row.id}
                      >
                        {row.id}
                      </td>

                      <td className="py-3 px-4 font-medium text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                        {row.userName}
                      </td>

                      {!isDashboard && (
                        <>
                          <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                            {row.userEmail}
                          </td>
                          <td
                            className="py-3 px-4 text-neutral-700 dark:text-neutral-200 max-w-[260px] truncate"
                            title={row.title}
                          >
                            {row.title}
                          </td>
                        </>
                      )}

                      <td className="py-3 px-4 font-medium text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                        {row.priceFormatted}
                      </td>

                      <td className="py-3 px-4 text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                        {row.createdAtFormatted}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {row.userEmail !== "N/A" ? (
                          <a
                            href={`mailto:${row.userEmail}`}
                            title={`Email ${row.userName}`}
                            className="inline-flex items-center justify-center p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-neutral-800 transition-colors"
                          >
                            <AiOutlineMail size={18} />
                          </a>
                        ) : (
                          <span className="text-neutral-400 dark:text-neutral-600">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer (Full-page view only) */}
        {!isDashboard && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-sm text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                Page <strong className="text-neutral-900 dark:text-neutral-100">{currentPage}</strong> of{" "}
                <strong className="text-neutral-900 dark:text-neutral-100">{totalPages}</strong>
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
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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

export default AllInvoices;