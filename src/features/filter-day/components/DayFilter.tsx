import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatDay } from "@/lib/filter-types";
import { ALL_DAYS, NO_DAY, type DayFilter } from "../lib/day-filter";

/** Choose which day to show; other units are faded on the map and in the list. */
export function DayFilterPicker({
  eventDates,
  value,
  matching,
  onChange,
}: {
  eventDates: readonly string[];
  value: DayFilter;
  /** Number of units matching the current filter. */
  matching: number;
  onChange: (value: DayFilter) => void;
}) {
  if (!eventDates.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span id="day-filter-label" className="text-sm font-medium">
        Vis dag
      </span>
      <ToggleGroup
        aria-labelledby="day-filter-label"
        variant="outline"
        size="sm"
        spacing={1}
        className="flex-wrap"
        value={[value]}
        onValueChange={(values) => {
          if (values.length) onChange(values[0] as DayFilter);
        }}
      >
        <ToggleGroupItem value={ALL_DAYS}>Alle</ToggleGroupItem>
        {eventDates.map((day) => (
          <ToggleGroupItem key={day} value={day}>
            {formatDay(day)}
          </ToggleGroupItem>
        ))}
        <ToggleGroupItem value={NO_DAY}>Ikke valgt</ToggleGroupItem>
      </ToggleGroup>
      {value !== ALL_DAYS && (
        <span className="text-xs text-muted-foreground" data-testid="day-filter-count">
          {matching} leiligheter
        </span>
      )}
    </div>
  );
}
