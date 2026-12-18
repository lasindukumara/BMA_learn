'use client';

import React, { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { store, initializeApp } from "../redux/store"; 

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: Readonly<ProvidersProps>) {
  return (
    <Provider store={store}>
      <CustomSessionProvider>
        {children}
      </CustomSessionProvider>
    </Provider>
  );
}

// ─── Custom Session Loader 
function CustomSessionProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Run your store initialization on mount/refresh
    const loadAuth = async () => {
      try {
        await initializeApp();
      } catch (error) {
        console.error("Failed to initialize auth state", error);
      } finally {
        // Whether it succeeds or fails (e.g., user is not logged in), 
        // we stop loading and show the app.
        setIsLoading(false);
      }
    };

    loadAuth();
  }, []);

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        role="status"
      >
        Restoring your session...
      </div>
    );
  }

  return <>{children}</>;
}