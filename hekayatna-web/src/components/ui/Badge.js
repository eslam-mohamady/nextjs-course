import { cn } from "@/lib/utils";

const tones = {
  default: "bg-stone-100 text-stone-700",
  brand: "bg-brand-100 text-brand-700",
  premium: "bg-amber-100 text-amber-800",
};

export default function Badge({ tone = "default", className, ...props }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-heading text-sm", tones[tone], className)}
      {...props}
    />
  );
}
