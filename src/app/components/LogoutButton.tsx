import React from "react";
import { useLogOut2Mutation } from "@/redux/Auth/authApi"; // Adjust path to your API
import { useRouter } from "next/navigation"; // Or 'next/router' depending on your Next.js version

const LogoutButton = () => {
  const [logOut, { isLoading }] = useLogOut2Mutation();
  const router = useRouter();

  const logoutHandler = async () => {
    try {
      // Trigger the mutation
      await logOut().unwrap();
      // Redirect the user to login or home page after successful logout
      router.push("/login"); 
    } catch (error) {
      console.error("Failed to log out cleanly:", error);
    }
  };

  return (
    <button 
      onClick={logoutHandler} 
      disabled={isLoading}
      className="px-4 py-2 bg-red-600 text-white rounded modern-flat-btn"
    >
      {isLoading ? "Logging out..." : "Log Out"}
    </button>
  );
};

export default LogoutButton;