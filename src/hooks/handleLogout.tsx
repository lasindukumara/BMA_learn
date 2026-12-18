import { useLogOut2Mutation } from "@/redux/Auth/authApi"; // Adjust path to your API
import { useRouter } from "next/navigation";
import { userLoggedOut } from "@/redux/Auth/authSlice"; // Adjusted path to match authApi location
import { useDispatch } from "react-redux";

export const useLogoutWrapper = () => {
  const [logOutApi] = useLogOut2Mutation();
  const router = useRouter();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      // 1. Call the mutation and unwrap the promise to catch errors properly
      await logOutApi().unwrap();
      
      // 2. Redirect the user
      router.push("/login");
    } catch (error) {
      console.error("Logout API failed, forcing state clear:", error);
      
      // Fallback: Force log out locally even if the network request fails
      dispatch(userLoggedOut());
      router.push("/login");
    }
  };

  return handleLogout;
};