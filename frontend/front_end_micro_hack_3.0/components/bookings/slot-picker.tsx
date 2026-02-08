import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import { format } from "date-fns"

interface Slot {
    slotStart: string
    slotEnd: string
    availableCount: number
    maxCapacity: number
}

interface SlotPickerProps {
    slots: Slot[]
    selectedSlot: string | null
    onSelect: (slotStart: string) => void
    loading?: boolean
}

export function SlotPicker({
    slots,
    selectedSlot,
    onSelect,
    loading,
}: SlotPickerProps) {
    if (loading) {
        return (
            <div className="flex h-40 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
                Loading slots...
            </div>
        )
    }

    if (slots.length === 0) {
        return (
            <div className="flex h-40 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
                No slots available for this date
            </div>
        )
    }

    return (
        <ScrollArea className="h-64 rounded-xl border p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {slots.map((slot) => {
                    const startTime = new Date(slot.slotStart)
                    const endTime = new Date(slot.slotEnd)
                    const isSelected = selectedSlot === slot.slotStart
                    const isFull = slot.availableCount === 0

                    return (
                        <button
                            key={slot.slotStart}
                            disabled={isFull}
                            onClick={() => onSelect(slot.slotStart)}
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 rounded-lg border p-3 text-sm transition-all hover:bg-accent disabled:opacity-50 disabled:hover:bg-transparent",
                                isSelected && "border-primary bg-primary/10 ring-1 ring-primary",
                                isFull && "bg-muted text-muted-foreground"
                            )}
                        >
                            <span className="font-semibold">
                                {format(startTime, "HH:mm")}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {format(endTime, "HH:mm")}
                            </span>
                            <span
                                className={cn(
                                    "mt-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                                    slot.availableCount > 5
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                        : slot.availableCount > 0
                                            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                                            : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                                )}
                            >
                                {slot.availableCount} left
                            </span>
                        </button>
                    )
                })}
            </div>
        </ScrollArea>
    )
}
