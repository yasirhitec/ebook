import { cn } from "@/lib/utils";

type AdSlotProps = {
  label?: string;
  position?: string;
  className?: string;
};

export const AdSlot = ({ label = "Ad Space", position, className }: AdSlotProps) => {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-dashed bg-muted/40 p-4 text-center text-xs text-muted-foreground",
        className,
      )}
    >
      <div className="text-sm font-semibold text-muted-foreground/80">{label}</div>
      {position ? (
        <div className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground/70">
          {position}
        </div>
      ) : null}
      <div className="mt-3 text-[11px] text-muted-foreground/70">
        {/* AdSense script / ad tag will go here */}
        Ad placement placeholder
      </div>
    </div>
  );
};

export default AdSlot;
