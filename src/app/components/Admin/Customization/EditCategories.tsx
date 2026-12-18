"use client";

import React, { FC, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  AiOutlineDelete,
  AiOutlinePlus,
  AiOutlineSave,
  AiOutlineUndo,
  AiOutlineTag,
} from "react-icons/ai";
import {
  useEditLayoutMutation,
  useGetHeroDataQuery,
} from "../../../../redux/features/layout/layout";
import Loader from "../../Loader/Loader";

interface CategoryItem {
  clientId: string;
  _id?: string;
  title: string;
}

const createClientId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const EditCategories: FC = () => {
  const { data, isLoading, refetch } = useGetHeroDataQuery("Categories", {
    refetchOnMountOrArgChange: true,
  });

  const [editLayout, { isLoading: isSaving }] = useEditLayoutMutation();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [newCategoryTitle, setNewCategoryTitle] = useState("");

  // Sync fetched categories into local state with stable client keys
  useEffect(() => {
    const serverCategories = data?.layout?.categories;
    if (Array.isArray(serverCategories)) {
      setCategories(
        serverCategories.map((item: { _id?: string; title: string }) => ({
          clientId: item._id || createClientId(),
          _id: item._id,
          title: item.title || "",
        }))
      );
    }
  }, [data]);

  // Compare normalized titles against server data
  const serverTitles = useMemo(() => {
    const raw = data?.layout?.categories || [];
    return raw.map((item: { title: string }) => (item.title || "").trim());
  }, [data]);

  const currentTitles = useMemo(
    () => categories.map((item) => item.title.trim()),
    [categories]
  );

  const hasChanges = useMemo(() => {
    if (serverTitles.length !== currentTitles.length) return true;
    return serverTitles.some((title: string, idx: number) => title !== currentTitles[idx]);
  }, [serverTitles, currentTitles]);

  const hasEmptyTitle = useMemo(
    () => categories.some((item) => item.title.trim() === ""),
    [categories]
  );

  // Detect duplicate titles (case-insensitive)
  const duplicateKeys = useMemo(() => {
    const counts = new Map<string, number>();
    categories.forEach((c) => {
      const normalized = c.title.trim().toLowerCase();
      if (normalized) {
        counts.set(normalized, (counts.get(normalized) || 0) + 1);
      }
    });
    return new Set(
      Array.from(counts.entries())
        .filter(([, count]) => count > 1)
        .map(([key]) => key)
    );
  }, [categories]);

  const hasDuplicates = duplicateKeys.size > 0;
  const canSave = hasChanges && !hasEmptyTitle && !hasDuplicates && !isSaving;

  // Update a single category title
  const handleTitleChange = (clientId: string, value: string) => {
    setCategories((prev) =>
      prev.map((item) =>
        item.clientId === clientId ? { ...item, title: value } : item
      )
    );
  };

  // Add a new category from the quick-add input
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryTitle.trim();

    if (!trimmed) {
      toast.error("Category title cannot be empty.");
      return;
    }

    const alreadyExists = categories.some(
      (c) => c.title.trim().toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      toast.error("This category already exists.");
      return;
    }

    setCategories((prev) => [
      ...prev,
      { clientId: createClientId(), title: trimmed },
    ]);
    setNewCategoryTitle("");
  };

  // Delete a category by its unique clientId
  const handleDeleteCategory = (clientId: string) => {
    setCategories((prev) => prev.filter((item) => item.clientId !== clientId));
  };

  // Discard unsaved edits
  const handleReset = () => {
    const serverCategories = data?.layout?.categories || [];
    setCategories(
      serverCategories.map((item: { _id?: string; title: string }) => ({
        clientId: item._id || createClientId(),
        _id: item._id,
        title: item.title || "",
      }))
    );
    setNewCategoryTitle("");
  };

  // Persist changes to API
  const handleSave = async () => {
    if (!canSave) return;

    const payload = categories.map(({ _id, title }) =>
      _id ? { _id, title: title.trim() } : { title: title.trim() }
    );

    try {
      await editLayout({
        type: "Categories",
        categories: payload,
      }).unwrap();
      toast.success("Categories updated successfully");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update categories.");
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                Course Categories
              </h1>
              {hasChanges && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Unsaved changes
                </span>
              )}
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              Add, rename, or remove categories shown across your course catalog.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {hasChanges && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <AiOutlineUndo size={16} />
                Discard
              </button>
            )}

            <button
              type="button"
              disabled={!canSave}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm cursor-pointer"
            >
              <AiOutlineSave size={16} />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm overflow-hidden">
          {/* Quick-Add Bar */}
          <form
            onSubmit={handleAddCategory}
            className="p-4 sm:p-5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60"
          >
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
              Add New Category
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={newCategoryTitle}
                onChange={(e) => setNewCategoryTitle(e.target.value)}
                placeholder="e.g. Web Development, UI/UX Design..."
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 transition-colors cursor-pointer shrink-0"
              >
                <AiOutlinePlus size={16} />
                Add Category
              </button>
            </div>
          </form>

          {/* Categories List */}
          {categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
              <div className="h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center text-neutral-400 mb-3">
                <AiOutlineTag size={22} />
              </div>
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                No categories yet
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Use the input above to create your first category.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
              {categories.map((item, index) => {
                const trimmed = item.title.trim();
                const isEmpty = trimmed === "";
                const isDuplicate =
                  !isEmpty && duplicateKeys.has(trimmed.toLowerCase());
                const hasError = isEmpty || isDuplicate;

                return (
                  <li
                    key={item.clientId}
                    className="flex items-center gap-3 px-4 sm:px-5 py-3 hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40 transition-colors"
                  >
                    <span className="w-7 text-xs font-mono text-neutral-400 dark:text-neutral-500 select-none shrink-0">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          handleTitleChange(item.clientId, e.target.value)
                        }
                        placeholder="Enter category title..."
                        className={`w-full px-3 py-1.5 text-sm rounded-lg border bg-transparent text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 transition-colors ${
                          hasError
                            ? "border-red-400 dark:border-red-600 focus:ring-red-500"
                            : "border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 focus:border-[#37a39a] focus:ring-[#37a39a]/30 focus:bg-white dark:focus:bg-neutral-900"
                        }`}
                      />
                      {isEmpty && (
                        <p className="text-xs text-red-500 mt-1 px-1">
                          Category title cannot be empty.
                        </p>
                      )}
                      {isDuplicate && (
                        <p className="text-xs text-red-500 mt-1 px-1">
                          Duplicate category name.
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      title={`Delete ${item.title || "category"}`}
                      aria-label={`Delete ${item.title || "category"}`}
                      onClick={() => handleDeleteCategory(item.clientId)}
                      className="p-2 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
                    >
                      <AiOutlineDelete size={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Footer Meta Bar */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 text-xs text-neutral-500 dark:text-neutral-400">
            <span>
              {categories.length}{" "}
              {categories.length === 1 ? "category" : "categories"} total
            </span>
            <span>
              {hasEmptyTitle
                ? "Fix empty titles before saving"
                : hasDuplicates
                ? "Resolve duplicate names before saving"
                : hasChanges
                ? "Ready to save"
                : "All changes saved"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditCategories;