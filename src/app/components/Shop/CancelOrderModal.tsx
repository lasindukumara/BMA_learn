// "use client";
// import React, { useState } from "react";

// interface CancelOrderModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onConfirm: (reason: string, additionalNotes?: string) => void;
//   isLoading?: boolean;
// }

// const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
//   isOpen,
//   onClose,
//   onConfirm,
//   isLoading = false,
// }) => {
//   const [reason, setReason] = useState("");
//   const [additionalNotes, setAdditionalNotes] = useState("");
//   const [error, setError] = useState("");

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!reason.trim()) {
//       setError("Cancellation reason is required");
//       return;
//     }

//     onConfirm(reason.trim(), additionalNotes.trim() || undefined);
//   };

//   const handleClose = () => {
//     if (!isLoading) {
//       setReason("");
//       setAdditionalNotes("");
//       setError("");
//       onClose();
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
//         <div className="mb-4">
//           <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
//             Cancel Order
//           </h2>
//           <p className="text-gray-600 dark:text-gray-400 text-sm">
//             Please provide a reason for cancelling this order. This action cannot be undone.
//           </p>
//         </div>

//         <form onSubmit={handleSubmit}>
//           <div className="mb-4">
//             <label
//               htmlFor="reason"
//               className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
//             >
//               Reason <span className="text-red-500">*</span>
//             </label>
//             <select
//               id="reason"
//               value={reason}
//               onChange={(e) => {
//                 setReason(e.target.value);
//                 setError("");
//               }}
//               className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
//                 error ? "border-red-500" : "border-gray-300"
//               }`}
//               disabled={isLoading}
//             >
//               <option value="">-- Select a reason --</option>
//               <option value="Changed my mind">Changed my mind</option>
//               <option value="Found a better deal">Found a better deal</option>
//               <option value="Order by mistake">Order by mistake</option>
//               <option value="No longer needed">No longer needed</option>
//               <option value="Delivery too slow">Delivery too slow</option>
//               <option value="Price too high">Price too high</option>
//               <option value="Other">Other</option>
//             </select>
//             {error && (
//               <p className="text-red-500 text-sm mt-1">{error}</p>
//             )}
//           </div>

//           <div className="mb-4">
//             <label
//               htmlFor="additionalNotes"
//               className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
//             >
//               Additional Notes <span className="text-gray-500 text-xs">(Optional)</span>
//             </label>
//             <textarea
//               id="additionalNotes"
//               value={additionalNotes}
//               onChange={(e) => setAdditionalNotes(e.target.value)}
//               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
//               rows={3}
//               placeholder="Any additional information you'd like to share..."
//               disabled={isLoading}
//             />
//           </div>

//           <div className="flex gap-3 justify-end">
//             <button
//               type="button"
//               onClick={handleClose}
//               disabled={isLoading}
//               className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
//             >
//               Keep Order
//             </button>
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
//             >
//               {isLoading ? (
//                 <>
//                   <svg
//                     className="animate-spin h-4 w-4 text-white"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                   Cancelling...
//                 </>
//               ) : (
//                 "Cancel Order"
//               )}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default CancelOrderModal;
"use client";
import React, { useState, useEffect } from "react";
import { HiOutlineExclamation, HiOutlineX } from "react-icons/hi";

interface CancelOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, additionalNotes?: string) => void;
  isLoading?: boolean;
}

const CANCELLATION_REASONS = [
  "Changed my mind",
  "Found a better deal",
  "Order by mistake",
  "No longer needed",
  "Delivery too slow",
  "Price too high",
  "Other",
];

const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}) => {
  const [reason, setReason] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [error, setError] = useState("");

  const handleClose = () => {
    if (!isLoading) {
      setReason("");
      setAdditionalNotes("");
      setError("");
      onClose();
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      setError("Please select a cancellation reason.");
      return;
    }

    onConfirm(reason.trim(), additionalNotes.trim() || undefined);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-gray-200/70 dark:border-gray-800/70 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
              <HiOutlineExclamation className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="cancel-order-title"
                className="text-lg font-semibold text-gray-900 dark:text-white"
              >
                Cancel Order
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                This action cannot be undone.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <HiOutlineX className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-5">
          {/* Reason Chips */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5">
              Reason for Cancellation <span className="text-rose-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {CANCELLATION_REASONS.map((item) => {
                const selected = reason === item;
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setReason(item);
                      setError("");
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all disabled:opacity-50 ${
                      selected
                        ? "bg-rose-500/10 border-rose-500/60 text-rose-600 dark:text-rose-400"
                        : "bg-gray-50 dark:bg-gray-800/60 border-gray-200/80 dark:border-gray-700/80 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            {error && (
              <p className="text-xs text-rose-500 mt-2">{error}</p>
            )}
          </div>

          {/* Additional Notes */}
          <div>
            <label
              htmlFor="additionalNotes"
              className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2"
            >
              Additional Notes{" "}
              <span className="normal-case font-normal text-gray-400">
                (Optional)
              </span>
            </label>
            <textarea
              id="additionalNotes"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              rows={3}
              disabled={isLoading}
              placeholder="Share any extra details..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700/80 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/50 transition-all resize-none disabled:opacity-50"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-200/70 dark:border-gray-800/70">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              Keep Order
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Cancelling...
                </>
              ) : (
                "Confirm Cancellation"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CancelOrderModal;