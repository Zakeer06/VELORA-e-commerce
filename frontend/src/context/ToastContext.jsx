import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, X, Info } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success", duration = 3800) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          const styles =
            toast.type === "error"
              ? "bg-neutral-950 text-white border-red-500/60"
              : toast.type === "info"
              ? "bg-neutral-950 text-white border-velora-accent/60"
              : "bg-neutral-950 text-white border-neutral-800";

          const Icon =
            toast.type === "error"
              ? AlertCircle
              : toast.type === "info"
              ? Info
              : CheckCircle2;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-none border shadow-2xl animate-fade-up ${styles}`}
            >
              <Icon
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  toast.type === "error"
                    ? "text-red-400"
                    : toast.type === "info"
                    ? "text-amber-300"
                    : "text-emerald-400"
                }`}
              />
              <p className="text-xs sm:text-sm leading-snug flex-1 tracking-wide">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-neutral-400 hover:text-white transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
