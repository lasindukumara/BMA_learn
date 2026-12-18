"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AiOutlineDelete,
  AiOutlineSearch,
  AiOutlineLeft,
  AiOutlineRight,
  AiOutlineArrowUp,
  AiOutlineArrowDown,
  AiFillStar,
  AiOutlineClose,
  AiOutlineWarning,
  AiOutlineBook,
} from "react-icons/ai";
import { FiEdit2 } from "react-icons/fi";
import { format } from "timeago.js";
import toast from "react-hot-toast";
import {
  useDeleteCourseMutation,
  useGetAllCoursesQuery,
} from "../../../../redux/features/courses/coursesApi";
import Loader from "../../Loader/Loader";

interface Course {
  _id: string;
  name: string;
  ratings?: number;
  purchased?: number;
  createdAt?: string;
}

type SortField = "name" | "ratings" | "purchased" | "createdAt";
type SortOrder = "asc" | "desc";

const AllCourses: FC = () => {
  // Delete modal state
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  // Table states (search, sort, pagination, selection)
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // RTK Query hooks
  const { isLoading, data, error, refetch } = useGetAllCoursesQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const [deleteCourse, { isLoading: isDeleting }] = useDeleteCourseMutation();

  // Surface fetch errors
  useEffect(() => {
    if (error && "data" in error) {
      const err = error as any;
      toast.error(err?.data?.message || "Failed to load courses.");
    }
  }, [error]);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        setCourseToDelete(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting]);

  // Reset pagination when search or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, rowsPerPage]);

  // Filter & sort courses
  const processedCourses = useMemo(() => {
    const courses: Course[] = data?.courses || [];
    const query = searchQuery.trim().toLowerCase();

    const filtered = query
      ? courses.filter(
          (course) =>
            course.name?.toLowerCase().includes(query) ||
            course._id?.toLowerCase().includes(query)
        )
      : courses;

    return [...filtered].sort((a, b) => {
      let valA: string | number = 0;
      let valB: string | number = 0;

      if (sortField === "name") {
        valA = (a.name || "").toLowerCase();
        valB = (b.name || "").toLowerCase();
      } else if (sortField === "ratings") {
        valA = Number(a.ratings) || 0;
        valB = Number(b.ratings) || 0;
      } else if (sortField === "purchased") {
        valA = Number(a.purchased) || 0;
        valB = Number(b.purchased) || 0;
      } else {
        valA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        valB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, searchQuery, sortField, sortOrder]);

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(processedCourses.length / rowsPerPage)
  );
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return processedCourses.slice(start, start + rowsPerPage);
  }, [processedCourses, currentPage, rowsPerPage]);

  // Checkbox selection helpers
  const allOnPageSelected =
    paginatedCourses.length > 0 &&
    paginatedCourses.every((c) => selectedIds.includes(c._id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !paginatedCourses.some((c) => c._id === id))
      );
    } else {
      const pageIds = paginatedCourses.map((c) => c._id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Sorting handler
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

  // Delete course handler
  const handleDelete = async () => {
    if (!courseToDelete) return;
    try {
      await deleteCourse(courseToDelete._id).unwrap();
      toast.success("Course deleted successfully");
      setSelectedIds((prev) => prev.filter((id) => id !== courseToDelete._id));
      setCourseToDelete(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete course.");
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="w-full p-4 sm:p-6">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            All Courses
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            {processedCourses.length}{" "}
            {processedCourses.length === 1 ? "course" : "courses"} total
            {selectedIds.length > 0 && ` • ${selectedIds.length} selected`}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <AiOutlineSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            size={17}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course title or ID..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <th className="py-3.5 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all courses on page"
                    className="h-4 w-4 rounded border-neutral-300 dark:border-neutral-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-4">ID</th>
                <th
                  onClick={() => handleSort("name")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Course Title {renderSortIcon("name")}
                </th>
                <th
                  onClick={() => handleSort("ratings")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Ratings {renderSortIcon("ratings")}
                </th>
                <th
                  onClick={() => handleSort("purchased")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Purchased {renderSortIcon("purchased")}
                </th>
                <th
                  onClick={() => handleSort("createdAt")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Created At {renderSortIcon("createdAt")}
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 text-sm">
              {paginatedCourses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center text-neutral-400">
                      <AiOutlineBook size={32} className="mb-2 opacity-60" />
                      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                        No courses found
                      </p>
                      {searchQuery && (
                        <p className="text-xs text-neutral-500 mt-1">
                          Try a different search term.
                        </p>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedCourses.map((course) => {
                  const isSelected = selectedIds.includes(course._id);

                  return (
                    <tr
                      key={course._id}
                      className={`transition-colors ${
                        isSelected
                          ? "bg-blue-50/60 dark:bg-blue-950/30"
                          : "hover:bg-neutral-50 dark:hover:bg-neutral-900/60"
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(course._id)}
                          aria-label={`Select ${course.name}`}
                          className="h-4 w-4 rounded border-neutral-300 dark:border-neutral-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>

                      <td
                        className="py-3.5 px-4 font-mono text-xs text-neutral-500 dark:text-neutral-400 max-w-[120px] truncate"
                        title={course._id}
                      >
                        {course._id}
                      </td>

                      <td
                        className="py-3.5 px-4 font-medium text-neutral-900 dark:text-neutral-100 max-w-[320px] truncate"
                        title={course.name}
                      >
                        {course.name}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
                          <AiFillStar size={13} className="text-amber-500" />
                          {Number(course.ratings || 0).toFixed(1)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
                        {(course.purchased || 0).toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4 text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                        {course.createdAt ? format(course.createdAt) : "N/A"}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/superadmin/Courses/Edit.Course/${course._id}`}
                            title="Edit Course"
                            aria-label={`Edit ${course.name}`}
                            className="inline-flex items-center justify-center p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-neutral-800 transition-colors"
                          >
                            <FiEdit2 size={17} />
                          </Link>

                          <button
                            type="button"
                            title="Delete Course"
                            aria-label={`Delete ${course.name}`}
                            onClick={() => setCourseToDelete(course)}
                            className="inline-flex items-center justify-center p-2 rounded-lg text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                          >
                            <AiOutlineDelete size={18} />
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
        {processedCourses.length > 0 && (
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

      {/* Delete Confirmation Modal */}
      {courseToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && setCourseToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
                <AiOutlineWarning size={22} />
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  Delete Course
                </h2>
              </div>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setCourseToDelete(null)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
              >
                <AiOutlineClose size={18} />
              </button>
            </div>

            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">
              Are you sure you want to delete{" "}
              <strong className="text-neutral-900 dark:text-neutral-100">
                &ldquo;{courseToDelete.name}&rdquo;
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setCourseToDelete(null)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Delete Course"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllCourses;