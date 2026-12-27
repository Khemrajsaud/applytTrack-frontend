import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export function CompaniesLoading({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-muted-foreground",
        className,
      )}
    >
      <Spinner className="size-8" />
      <span className="text-sm">Loading companies...</span>
    </div>
  );
}
