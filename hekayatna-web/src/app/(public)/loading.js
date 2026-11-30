import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Skeleton className="h-96" />
    </main>
  );
}
