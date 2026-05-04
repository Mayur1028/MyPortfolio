// src/hooks/useSubscribe.ts
import { useState } from "react";
import { subscriberApi } from "../services/api";

type Status = "idle" | "loading" | "success" | "error";

export function useSubscribe() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setError] = useState<string | null>(null);

  const subscribe = async (email: string) => {
    setStatus("loading");
    setError(null);
    try {
      await subscriberApi.subscribe(email);
      setStatus("success");
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Something went wrong.");
      setStatus("error");
    }
  };

  const reset = () => {
    setStatus("idle");
    setError(null);
  };

  return { subscribe, status, errorMsg, reset };
}
