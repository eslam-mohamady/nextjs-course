import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-brand-700 text-white hover:bg-brand-600",
  secondary: "border border-line bg-white text-ink hover:bg-stone-50",
  ghost: "text-brand-700 hover:bg-brand-50",
};

export default function Button({ variant = "primary", className, ...props }) {
  return (
    <button
      className={cn(
        "rounded-lg px-4 py-2 font-bold transition disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
