import { Skeleton } from "@/components/ui/skeleton";

export default function ApplicationsLoading() {
  return (
    <div className="flex flex-col gap-6 px-6 py-8 sm:px-10">
      <div>
        <Skeleton className="h-7 w-24" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-16 w-32 rounded-xl" />
        <Skeleton className="h-16 w-32 rounded-xl" />
      </div>
      <div className="hidden gap-4 lg:flex">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex w-64 shrink-0 flex-col gap-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
