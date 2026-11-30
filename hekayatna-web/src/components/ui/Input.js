import { cn } from "@/lib/utils";

export default function Input({ className, error, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      <input
        className={cn(
          "rounded-lg border bg-white px-3 py-2 outline-none focus:border-brand-500",
          error ? "border-red-500" : "border-line",
          className,
        )}
        aria-invalid={error ? "true" : undefined}
        {...props}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
