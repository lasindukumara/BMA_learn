import { styles } from "@/app/styles/style";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import {
  useCreateOrderMutation,
  useUploadPaymentSlipMutation,
} from "@/redux/features/orders/ordersApi";
import {
  LinkAuthenticationElement,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { IoCloseOutline, IoCloudUploadOutline, IoCheckmarkCircle } from "react-icons/io5";
import { io } from "socket.io-client";
import {
  formatCoursePrice,
  getCoursePricing,
} from "@/app/utils/coursePricing";

const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "";
const socket = io(ENDPOINT, { transports: ["websocket"] });

const ACCENT = "#37a39a";

type Props = {
  setOpen: (open: boolean) => void;
  data: any;
  user: any;
};

const Spinner = () => (
  <svg
    className="animate-spin h-4 w-4 text-white"
    viewBox="0 0 24 24"
    fill="none"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    />
  </svg>
);

const CheckOutForm: React.FC<Props> = ({ setOpen, data, user }) => {
  const pricing = getCoursePricing(data ?? {});
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "slip">("stripe");
  const [message, setMessage] = useState<string>("");
  const [promoCode, setPromoCode] = useState<string>("");

  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipBase64, setSlipBase64] = useState<string>("");
  const [slipMimeType, setSlipMimeType] = useState<string>("");

  const [createOrder, { data: orderData, error }] = useCreateOrderMutation();
  const [loadUser, setLoadUser] = useState(false);
  useLoadUserQuery(undefined, { skip: !loadUser });
  const [isLoading, setIsLoading] = useState(false);

  const [uploadPaymentSlip, { isLoading: uploadIsLoading, isError: uploadIsError, error: uploadError }] =
    useUploadPaymentSlipMutation();

  const switchTab = (tab: "stripe" | "slip") => {
    setPaymentMethod(tab);
    setMessage("");
  };

  const handleStripeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsLoading(true);
    setMessage("");

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: "if_required",
    });

    if (stripeError) {
      setMessage(stripeError.message ?? "Something went wrong with Stripe payment");
      setIsLoading(false);
    } else if (paymentIntent && paymentIntent.status === "succeeded") {
      setIsLoading(false);
      createOrder({ courseId: data?._id, payment_info: paymentIntent });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type)) {
      toast.error("Invalid file type. Please upload JPG, PNG, WEBP, or PDF.");
      return;
    }
    setSlipFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setSlipBase64(reader.result as string);
      setSlipMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleSlipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipBase64) {
      toast.error("Please select a payment slip to upload.");
      return;
    }

    setMessage("");

    try {
      const resData = await uploadPaymentSlip({
        courseId: data?._id,
        promoCode: promoCode || undefined,
        slip: slipBase64,
        slipMimeType,
      }).unwrap();

      toast.success(resData.message || "Slip verified, access granted!");

      setLoadUser(true);
      socket.emit("notification", {
        title: "New Order (Slip Upload)",
        message: `User ${user.name} submitted a slip for immediate verification access.`,
        userId: user._id,
      });

      setOpen(false);
      router.push(`/course-access/${data?._id}`);
    } catch (err: any) {
      setMessage(err.message || "Something went wrong while processing the slip.");
      toast.error(err.message || "Upload Failed");
    }
  };

  useEffect(() => {
    if (orderData) {
      setLoadUser(true);
      socket.emit("notification", {
        title: "New Order",
        message: `You have a new order from ${data.name}`,
        userId: user._id,
      });
      router.push(`/course-access/${data?._id}`);
    }

    if (error && "data" in error) {
      toast.error((error as any).data.message);
    }
  }, [orderData, error, data, user, router]);

  const uploadErrorMessage =
    (uploadError && "data" in uploadError && (uploadError.data as any)?.message) ||
    (uploadError as any)?.message ||
    "Upload failed";

  return (
    <div className="w-full max-w-[460px] mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/30 ring-1 ring-slate-900/5 dark:ring-white/10 font-Poppins overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h2 className="text-[17px] font-[600] text-slate-800 dark:text-white">
          {pricing.monthlyPlan ? "Pay for one month of access" : "Complete your purchase"}
        </h2>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {formatCoursePrice(pricing.amount, pricing.currency)}
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
        >
          <IoCloseOutline size={22} />
        </button>
      </div>

      {/* Segmented tab control */}
      <div className="px-5">
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {(["stripe", "slip"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => switchTab(tab)}
              className={`flex-1 py-2 rounded-lg text-[13.5px] font-[600] transition-all ${
                paymentMethod === tab
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {tab === "stripe" ? "Pay with Card" : "Bank Transfer"}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-5 pt-4">
        {paymentMethod === "stripe" && (
          <form id="payment-form" onSubmit={handleStripeSubmit} className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <LinkAuthenticationElement id="link-authentication-element" />
              <div className="mt-3">
                <PaymentElement id="payment-element" />
              </div>
            </div>

            <button
              disabled={isLoading || !stripe || !elements}
              id="submit"
              type="submit"
              style={{ backgroundColor: ACCENT }}
              className="w-full h-11 rounded-xl flex items-center justify-center gap-2 text-white font-[600] text-[14.5px] transition-opacity disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
            >
              {isLoading && <Spinner />}
              <span id="button-text">
                {isLoading
                  ? "Processing payment…"
                  : pricing.monthlyPlan
                    ? "Pay for one month"
                    : "Pay now"}
              </span>
            </button>
          </form>
        )}

        {paymentMethod === "slip" && (
          <form id="slip-form" onSubmit={handleSlipSubmit} className="space-y-4 text-slate-800 dark:text-white">
            <div>
              <label className="block text-[13px] font-[500] mb-1.5 text-slate-600 dark:text-slate-300">
                Promo code (optional)
              </label>
              <input
                type="text"
                placeholder="SUMMER50"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none text-[14px] transition-colors focus:border-[#37a39a] focus:bg-white dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-[13px] font-[500] mb-1.5 text-slate-600 dark:text-slate-300">
                Upload receipt
              </label>
              <label
                className={`flex flex-col items-center justify-center w-full h-28 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
                  slipFile
                    ? "border-[#37a39a] bg-[#37a39a]/5"
                    : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                {slipFile ? (
                  <div className="flex flex-col items-center gap-1.5 text-center px-3">
                    <IoCheckmarkCircle size={22} style={{ color: ACCENT }} />
                    <p className="text-[12.5px] text-slate-600 dark:text-slate-300 truncate max-w-[280px]">
                      {slipFile.name}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-center px-3">
                    <IoCloudUploadOutline size={22} className="text-slate-400" />
                    <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                      JPG, PNG, WEBP or PDF
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            </div>

            <button
              disabled={!slipBase64 || uploadIsLoading}
              type="submit"
              style={{ backgroundColor: ACCENT }}
              className="w-full h-11 rounded-xl flex items-center justify-center gap-2 text-white font-[600] text-[14.5px] transition-opacity disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
            >
              {uploadIsLoading && <Spinner />}
              <span>{uploadIsLoading ? "Uploading…" : "Upload receipt & unlock"}</span>
            </button>

            <div className="flex gap-2 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg px-3 py-2.5 text-[12.5px] text-amber-800 dark:text-amber-300">
              <span className="font-[600] shrink-0">Note:</span>
              <span>
                Uploading grants immediate temporary access. If the transfer can't be verified, access is revoked.
              </span>
            </div>

            {uploadIsError && (
              <p className="text-red-500 text-[13px] text-center">{uploadErrorMessage}</p>
            )}
          </form>
        )}

        {message && (
          <p id="payment-message" className="text-red-500 text-[13px] text-center pt-3">
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default CheckOutForm;