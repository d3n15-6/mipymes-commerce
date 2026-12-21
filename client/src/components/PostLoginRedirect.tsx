import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

/** Tras volver del login, respeta la opción "vendedor" elegida antes de salir. */
export default function PostLoginRedirect() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!user) return;
    try {
      if (sessionStorage.getItem("mipymes-wants-seller") !== "1") return;
      sessionStorage.removeItem("mipymes-wants-seller");
    } catch {
      return;
    }
    if (user.role === "seller") navigate("/seller-dashboard");
    else if (user.role !== "admin") navigate("/register");
  }, [user, navigate]);

  return null;
}
