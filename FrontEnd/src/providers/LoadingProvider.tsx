import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SplashLoader } from "@/components/feedback/SplashLoader";

type LoadingContextValue = {
  pending: number;
  start: () => void;
  end: () => void;
};

const LoadingContext = createContext<LoadingContextValue | null>(null);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState(0);

  useEffect(() => {
    const onStart = () => setPending((p) => p + 1);
    const onEnd = () => setPending((p) => Math.max(0, p - 1));
    window.addEventListener("bizflow:loading-start", onStart);
    window.addEventListener("bizflow:loading-end", onEnd);
    return () => {
      window.removeEventListener("bizflow:loading-start", onStart);
      window.removeEventListener("bizflow:loading-end", onEnd);
    };
  }, []);

  const value = useMemo(
    () => ({
      pending,
      start: () => setPending((p) => p + 1),
      end: () => setPending((p) => Math.max(0, p - 1)),
    }),
    [pending]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <SplashLoader show={pending > 0} />
    </LoadingContext.Provider>
  );
}

export function useGlobalLoading() {
  const ctx = useContext(LoadingContext);
  if (!ctx) throw new Error("useGlobalLoading must be used inside LoadingProvider");
  return ctx;
}
