"use client";

import React, {
  FC,
  FormEvent,
  ChangeEvent,
  DragEvent,
  useState,
  useCallback,
  useEffect,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AiOutlineArrowLeft,
  AiOutlineCloudUpload,
  AiOutlineLink,
  AiOutlineDelete,
  AiOutlineDollar,
  AiOutlineInbox,
  AiOutlinePicture,
  AiOutlinePlus,
} from "react-icons/ai";
import { useAddItemMutation } from "@/redux/features/shop/shopApi";

const CATEGORIES = [
  "Geography",
  "Science",
  "Mathematics",
  "History",
  "Language",
  "Art",
  "Other",
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const AddItemPage: FC = () => {
  const router = useRouter();
  const [addItem, { isLoading }] = useAddItemMutation();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
  });

  // Keep URL and uploaded file separate so switching tabs doesn't dump base64 into the URL input
  const [imageType, setImageType] = useState<"url" | "file">("url");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadedImage, setUploadedImage] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const activeImage =
    imageType === "url" ? imageUrl.trim() : uploadedImage;

  useEffect(() => {
    setPreviewError(false);
  }, [activeImage]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const processFile = useCallback((file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (PNG, JPG, WebP, etc.).");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("Image size should be less than 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setUploadedImage(reader.result);
        setUploadedFileName(file.name);
        setPreviewError(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleClearImage = () => {
    if (imageType === "url") {
      setImageUrl("");
    } else {
      setUploadedImage("");
      setUploadedFileName("");
    }
    setPreviewError(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const parsedPrice = Number.parseFloat(formData.price);
    const parsedStock = Number.parseInt(formData.stock, 10);

    if (!formData.name.trim() || !formData.description.trim()) {
      toast.error("Please fill in the item name and description.");
      return;
    }

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      toast.error("Please enter a valid stock quantity.");
      return;
    }

    if (!activeImage) {
      toast.error(
        imageType === "url"
          ? "Please enter a valid image URL."
          : "Please upload a product image."
      );
      return;
    }

    try {
      await addItem({
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category,
        price: parsedPrice,
        stock: parsedStock,
        image: activeImage,
      }).unwrap();

      toast.success("Item added successfully");
      router.push("/Admin/Shop");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to add item.");
    }
  };

  const inputBase =
    "w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a] focus:border-transparent transition-colors";
  const labelBase =
    "block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5";

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/Admin/Shop"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-[#37a39a] transition-colors mb-2"
        >
          <AiOutlineArrowLeft size={14} />
          Back to Shop Items
        </Link>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Add New Item
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
          Create a new product listing with pricing, stock levels, and cover
          imagery.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Item Details */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Item Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label htmlFor="name" className={labelBase}>
                Item Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g. A/L Economics Past Paper Book"
                className={inputBase}
              />
            </div>

            <div>
              <label htmlFor="category" className={labelBase}>
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className={inputBase}
              >
                <option value="">Select Category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="description"
                className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
              >
                Description <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-neutral-400">
                {formData.description.length} chars
              </span>
            </div>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Describe the item, edition details, dimensions, or included materials..."
              className={`${inputBase} resize-y`}
            />
          </div>
        </div>

        {/* Section 2: Pricing & Inventory */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Pricing & Inventory
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="price" className={labelBase}>
                Price (USD) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <AiOutlineDollar
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="price"
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className={`${inputBase} pl-9`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="stock" className={labelBase}>
                Stock Quantity <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <AiOutlineInbox
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="stock"
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  step="1"
                  placeholder="e.g. 25"
                  className={`${inputBase} pl-9`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Product Image */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Product Image <span className="text-red-500">*</span>
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Link an external image URL or upload directly (max 5MB).
              </p>
            </div>

            {/* Segmented Mode Switcher */}
            <div className="inline-flex bg-neutral-100 dark:bg-neutral-900 p-1 rounded-lg border border-neutral-200 dark:border-neutral-800 self-start">
              <button
                type="button"
                onClick={() => setImageType("url")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  imageType === "url"
                    ? "bg-white dark:bg-neutral-800 text-[#37a39a] shadow-sm font-semibold"
                    : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
                }`}
              >
                <AiOutlineLink size={14} />
                Image URL
              </button>
              <button
                type="button"
                onClick={() => setImageType("file")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  imageType === "file"
                    ? "bg-white dark:bg-neutral-800 text-[#37a39a] shadow-sm font-semibold"
                    : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
                }`}
              >
                <AiOutlineCloudUpload size={14} />
                Upload File
              </button>
            </div>
          </div>

          {imageType === "url" ? (
            <div>
              <label htmlFor="image-url" className={labelBase}>
                Image URL
              </label>
              <div className="relative">
                <AiOutlineLink
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="image-url"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  required={imageType === "url"}
                  placeholder="https://example.com/product-image.jpg"
                  className={`${inputBase} pl-9`}
                />
              </div>
            </div>
          ) : (
            <div>
              <input
                id="item-image-file"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <label
                htmlFor="item-image-file"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center w-full min-h-[150px] p-6 rounded-xl border-2 border-dashed transition-all cursor-pointer ${
                  dragging
                    ? "border-[#37a39a] bg-teal-50/60 dark:bg-teal-950/30"
                    : "border-neutral-300 dark:border-neutral-700 hover:border-[#37a39a] bg-neutral-50/50 dark:bg-neutral-900/40"
                }`}
              >
                <div className="h-11 w-11 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 dark:text-neutral-400 mb-2.5">
                  <AiOutlineCloudUpload size={22} />
                </div>
                <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 text-center">
                  {uploadedFileName ? (
                    <>
                      Selected:{" "}
                      <span className="text-[#37a39a]">{uploadedFileName}</span>
                    </>
                  ) : (
                    <>
                      Drag and drop an image here, or{" "}
                      <span className="text-[#37a39a] underline">browse</span>
                    </>
                  )}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  PNG, JPG, or WebP • Max 5MB (saved as base64)
                </p>
              </label>
            </div>
          )}

          {/* Live Image Preview (works for both URL and File modes) */}
          {activeImage && (
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Live Preview
                </span>
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  <AiOutlineDelete size={14} />
                  Remove Image
                </button>
              </div>

              <div className="relative h-52 w-52 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 overflow-hidden flex items-center justify-center">
                {!previewError ? (
                  <img
                    src={activeImage}
                    alt={formData.name || "Product preview"}
                    onError={() => setPreviewError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4 text-neutral-400">
                    <AiOutlinePicture size={28} className="mx-auto mb-1.5" />
                    <p className="text-xs">Could not load preview from URL</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => router.back()}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg bg-[#37a39a] hover:bg-[#2f8f87] text-white disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
          >
            <AiOutlinePlus size={16} />
            {isLoading ? "Adding Item..." : "Add Item"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddItemPage;