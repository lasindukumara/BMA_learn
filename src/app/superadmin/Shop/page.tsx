"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineSearch,
  AiOutlineLeft,
  AiOutlineRight,
  AiOutlineArrowUp,
  AiOutlineArrowDown,
  AiOutlineWarning,
  AiOutlineClose,
  AiOutlineReload,
  AiOutlineShopping,
  AiOutlinePicture,
} from "react-icons/ai";
import { FiEdit2 } from "react-icons/fi";
import {
  useGetAllItemsQuery,
  useDeleteItemMutation,
} from "@/redux/features/shop/shopApi";
import Loader from "@/app/components/Loader/Loader";

interface ShopItem {
  _id: string;
  name: string;
  price?: number;
  stock?: number;
  category?: string;
  image?: string | { url?: string };
}

type SortField = "name" | "price" | "stock" | "category";
type SortOrder = "asc" | "desc";

const getImageUrl = (image?: string | { url?: string }): string => {
  if (!image) return "";
  if (typeof image === "string") return image;
  return image.url || "";
};

const AdminShopPage: FC = () => {
  const { data, isLoading, error, refetch } = useGetAllItemsQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const [deleteItem, { isLoading: isDeleting }] = useDeleteItemMutation();

  // Table states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modal & broken-image tracking
  const [itemToDelete, setItemToDelete] = useState<ShopItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Close delete modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        setItemToDelete(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, rowsPerPage]);

  const allItems: ShopItem[] = useMemo(() => data?.items || [], [data]);

  // Unique categories for filter dropdown
  const categories = useMemo(() => {
    const set = new Set<string>();
    allItems.forEach((item) => {
      if (item.category?.trim()) set.add(item.category.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allItems]);

  // Quick inventory summary
  const inventoryStats = useMemo(() => {
    const total = allItems.length;
    const lowStock = allItems.filter((i) => {
      const s = Number(i.stock ?? 0);
      return s > 0 && s <= 5;
    }).length;
    const outOfStock = allItems.filter((i) => Number(i.stock ?? 0) <= 0).length;
    return { total, lowStock, outOfStock };
  }, [allItems]);

  // Filter & sort items
  const processedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = allItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" ||
        (item.category || "").trim() === selectedCategory;

      const matchesSearch =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.category?.toLowerCase().includes(query) ||
        item._id?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      let valA: string | number = "";
      let valB: string | number = "";

      if (sortField === "price") {
        valA = Number(a.price) || 0;
        valB = Number(b.price) || 0;
      } else if (sortField === "stock") {
        valA = Number(a.stock) || 0;
        valB = Number(b.stock) || 0;
      } else {
        valA = (a[sortField] || "").toLowerCase();
        valB = (b[sortField] || "").toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [allItems, searchQuery, selectedCategory, sortField, sortOrder]);

  // Pagination slice
  const totalPages = Math.max(
    1,
    Math.ceil(processedItems.length / rowsPerPage)
  );
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return processedItems.slice(start, start + rowsPerPage);
  }, [processedItems, currentPage, rowsPerPage]);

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

  const renderStockBadge = (stockValue?: number) => {
    const stock = Number(stockValue ?? 0);
    if (stock <= 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400">
          Out of stock
        </span>
      );
    }
    if (stock <= 5) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          Low ({stock})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
        {stock} in stock
      </span>
    );
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteItem(itemToDelete._id).unwrap();
      toast.success("Item deleted successfully");
      setItemToDelete(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete item");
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
            Error loading shop items
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
            We couldn&apos;t load the product catalog. Please try again.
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
            Shop Items Management
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            {inventoryStats.total}{" "}
            {inventoryStats.total === 1 ? "item" : "items"} total
            {inventoryStats.lowStock > 0 &&
              ` • ${inventoryStats.lowStock} low stock`}
            {inventoryStats.outOfStock > 0 &&
              ` • ${inventoryStats.outOfStock} out of stock`}
          </p>
        </div>

        <Link
          href="/superadmin/Shop/add-item"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white transition-colors shadow-sm shrink-0"
        >
          <AiOutlinePlus size={17} />
          Add New Item
        </Link>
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
              placeholder="Search name, category, ID..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
            />
          </div>

          {/* Category Filter */}
          {categories.length > 0 && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}
        </div>

        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          Showing {processedItems.length} of {allItems.length} items
        </span>
      </div>

      {/* Table Card */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <th className="py-3.5 px-4 w-20">Image</th>
                <th
                  onClick={() => handleSort("name")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Name {renderSortIcon("name")}
                </th>
                <th
                  onClick={() => handleSort("category")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Category {renderSortIcon("category")}
                </th>
                <th
                  onClick={() => handleSort("price")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Price {renderSortIcon("price")}
                </th>
                <th
                  onClick={() => handleSort("stock")}
                  className="py-3.5 px-4 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Stock {renderSortIcon("stock")}
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 text-sm">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-neutral-400">
                      <div className="h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center mb-3">
                        <AiOutlineShopping size={24} />
                      </div>
                      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                        No shop items found
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                        {searchQuery || selectedCategory !== "all"
                          ? "Try adjusting your search or category filter."
                          : "Add your first product to start selling."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => {
                  const imgSrc = getImageUrl(item.image);
                  const showImage = Boolean(imgSrc) && !failedImages[item._id];

                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-neutral-50 dark:hover:bg-neutral-900/60 transition-colors"
                    >
                      {/* Thumbnail */}
                      <td className="py-3 px-4">
                        <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center shrink-0">
                          {showImage ? (
                            <Image
                              src={imgSrc}
                              alt={item.name}
                              fill
                              sizes="56px"
                              className="object-cover"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [item._id]: true,
                                }))
                              }
                            />
                          ) : (
                            <AiOutlinePicture
                              size={22}
                              className="text-neutral-400"
                            />
                          )}
                        </div>
                      </td>

                      {/* Name & ID */}
                      <td className="py-3 px-4">
                        <div
                          className="font-medium text-neutral-900 dark:text-neutral-100 max-w-[260px] truncate"
                          title={item.name}
                        >
                          {item.name}
                        </div>
                        <div className="text-xs font-mono text-neutral-400 dark:text-neutral-500 truncate max-w-[140px]">
                          {item._id}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                          {item.category || "Uncategorized"}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4 font-mono font-semibold text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                        ${Number(item.price || 0).toFixed(2)}
                      </td>

                      {/* Stock */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {renderStockBadge(item.stock)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/superadmin/Shop/edit-item/${item._id}`}
                            title={`Edit ${item.name}`}
                            aria-label={`Edit ${item.name}`}
                            className="inline-flex items-center justify-center p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-neutral-800 transition-colors"
                          >
                            <FiEdit2 size={17} />
                          </Link>

                          <button
                            type="button"
                            disabled={isDeleting}
                            title={`Delete ${item.name}`}
                            aria-label={`Delete ${item.name}`}
                            onClick={() => setItemToDelete(item)}
                            className="inline-flex items-center justify-center p-2 rounded-lg text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 transition-colors cursor-pointer"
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
        {processedItems.length > 0 && (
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

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && setItemToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
                <AiOutlineWarning size={22} />
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  Delete Shop Item
                </h2>
              </div>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setItemToDelete(null)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
              >
                <AiOutlineClose size={18} />
              </button>
            </div>

            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">
              Are you sure you want to delete{" "}
              <strong className="text-neutral-900 dark:text-neutral-100">
                &ldquo;{itemToDelete.name}&rdquo;
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setItemToDelete(null)}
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
                {isDeleting ? "Deleting..." : "Delete Item"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminShopPage;