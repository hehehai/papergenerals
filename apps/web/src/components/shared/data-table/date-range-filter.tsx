import { format } from "date-fns";
import { zhCN as dateFnsZhCN } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { zhCN } from "react-day-picker/locale";
import { Button, buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function formatDay(date: Date) {
  return format(date, "yyyy年M月d日", { locale: dateFnsZhCN });
}

interface DateRangeFilterProps {
  value: DateRange | undefined;
  onChange: (value: DateRange | undefined) => void;
}

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  const hasValue = value?.from;

  return (
    <div className="flex items-center gap-1">
      <Popover>
        <PopoverTrigger
          render={
            <Button
              className={cn(
                "relative w-72 justify-start gap-1 font-normal",
                !hasValue && "text-muted-foreground"
              )}
              variant="outline"
            >
              <span className="i-hugeicons-calendar-03 mr-1 size-4" />
              <span className="truncate">
                {value?.from
                  ? value.to
                    ? `${formatDay(value.from)} - ${formatDay(value.to)}`
                    : formatDay(value.from)
                  : "选择创建日期范围"}
              </span>

              {hasValue && (
                <span
                  aria-label="清除日期范围"
                  className={cn(
                    buttonVariants({ size: "icon-xs", variant: "ghost" }),
                    "absolute top-1/2 right-1 ml-auto -translate-y-1/2"
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(undefined);
                  }}
                >
                  <span className="i-hugeicons-cancel-01 size-3.5" />
                </span>
              )}
            </Button>
          }
        />
        <PopoverContent align="start" className="w-auto">
          <Calendar
            className="p-0"
            locale={zhCN}
            mode="range"
            numberOfMonths={2}
            onSelect={onChange}
            selected={value}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export type { DateRange } from "react-day-picker";
