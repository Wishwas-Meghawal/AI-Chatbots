import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/IconButton";

const ToastContext = createContext(null);

const variantStyles = {
  success: {
    border: "border-success/40",
    icon: CheckCircle2,
    iconColor: "text-success",
    role: "status",
  },
  error: {
    border: "border-danger/40",
    icon: AlertCircle,
    iconColor: "text-danger",
    role: "alert",
  },
  warning: {
    border: "border-warning/40",
    icon: AlertTriangle,
    iconColor: "text-warning",
    role: "status",
  },
  info: {
    border: "border-info/40",
    icon: Info,
    iconColor: "text-info",
    role: "status",
  },
};

function ToastItem({ toast, onDismiss }) {
  const { id, title, description, variant = "info", duration = 5000, action } = toast;
  const meta = variantStyles[variant] || variantStyles.info;
  const Icon = meta.icon;

  const timerRef = useRef(null);
  const remainingRef = useRef(duration);
  const startRef = useRef(Date.now());

  const startTimer = useCallback(() => {
    if (!duration || duration <= 0) return;
    startRef.current = Date.now();
    timerRef.current = setTimeout(() => onDismiss(id), remainingRef.current);
  }, [duration, id, onDismiss]);

  const pauseTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startRef.current));
    }
  };

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [startTimer]);

  return (
    <div
      role={meta.role}
      aria-live={variant === "error" ? "assertive" : "polite"}
      onMouseEnter={pauseTimer}
      onMouseLeave={startTimer}
      className={cn(
        "pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-lg border bg-surface-3 p-3.5 text-fg shadow-overlay",
        meta.border
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", meta.iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className="font-medium text-fg">{title}</p>}
        {description && <p className="mt-0.5 text-xs text-fg-muted">{description}</p>}
        {action && <div className="mt-2">{action}</div>}
      </div>
      <IconButton
        label="Dismiss notification"
        icon={<X />}
        size="sm"
        tooltip={false}
        onClick={() => onDismiss(id)}
      />
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((opts) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, ...opts }]);
    return id;
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-toast flex flex-col gap-2"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { toast: () => {}, dismiss: () => {} };
  }
  return ctx;
}
