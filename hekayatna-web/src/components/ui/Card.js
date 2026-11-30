import { cn } from "@/lib/utils";

export default function Card({ className, ...props }) {
  return <div className={cn("rounded-xl border border-line bg-white", className)} {...props} />;
}
