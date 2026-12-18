"use client";
import React, { useEffect, useState } from "react";
import { Construction, Mail, CheckCircle } from "lucide-react";
import { useCreateNewsletterMutation } from "@/redux/features/newsletter/newsletterApi";
import toast from "react-hot-toast";

export default function UnderConstruction() {
  const [createNewsletter, { isSuccess, error }] =
    useCreateNewsletterMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = () => {
    if (email && email.includes("@") && name) {
      createNewsletter({ name, email });
    }
  };

  useEffect(() => {
    if (isSuccess) {
      setSubscribed(true);
      toast.success("Subscribed successfully!");
      setTimeout(() => {
        setName("");
        setEmail("");
        setSubscribed(false);
      }, 3000);
    } else if (error) {
      toast.error(
        `Subscription failed. Please try again. ${
          (error as any)?.data?.message || ""
        }`
      );
    }
  }, [isSuccess, error]);

  return (
    <div className="min-h-screen bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black duration-300 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Icon */}
        <div className="mb-8">
          <Construction
            size={80}
            className="mx-auto text-gray-800 dark:text-gray-200"
          />
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Under Construction
        </h1>

        {/* Subtitle */}
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
          We&apos;re working hard to bring you something amazing. Stay tuned!
        </p>

        {/* Email Signup */}
        <div className="max-w-md mx-auto mb-8">
          {!subscribed ? (
            <div className="flex flex-col items-center">
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={name}
                  autoComplete="name"
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-600 mb-3 sm:mb-0"
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={email}
                  autoComplete="email"
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSubscribe()}
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-600"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 mt-3">
                <button
                  onClick={handleSubscribe}
                  className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                >
                  <Mail size={20} />
                  Notify Me
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-center gap-2 text-gray-900 dark:text-white">
                <CheckCircle size={24} />
                <span className="font-semibold">
                  Thanks! We&apos;ll keep you updated.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Contact */}
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Questions? Email us at{" "}
          <a
            href="mailto:brightmindsacademyedu.lk@gmail.com"
            className="text-gray-900 dark:text-white font-semibold hover:underline"
          >
            brightmindsacademyedu.lk@gmail.com
          </a>
        </p>
      </div>
    </div>
  );
}
