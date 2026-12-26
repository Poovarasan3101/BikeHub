import { useApp } from "../context/AppContext";

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const badgeStyle =
    toast.type === "error"
      ? "border-red-500 bg-red-950/85 text-red-100"
      : toast.type === "info"
        ? "border-white/30 bg-black/75 text-white"
        : "border-red-600/80 bg-black/80 text-white";

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className={`toast-enter fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-md ${badgeStyle}`}
    >
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          toast.type === "error"
            ? "bg-red-400"
            : toast.type === "info"
              ? "bg-white"
              : "bg-red-600"
        }`}
      />
      <span>{toast.message}</span>
    </div>
  );
}
