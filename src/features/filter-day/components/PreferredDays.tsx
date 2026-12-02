import { useEffect, useRef, useState } from "react";
import { CalendarDaysIcon, SaveIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { filterApi } from "@/lib/filter-api";
import { formatDay, formatDays, type UnitStatus } from "@/lib/filter-types";

/** Board edits the days the residents chose; the craftsman only reads them. */
export function PreferredDays({
  unit,
  eventDates,
  isBoard,
  disabled,
  onSave,
}: {
  unit: UnitStatus;
  eventDates: readonly string[];
  isBoard: boolean;
  disabled: boolean;
  onSave: (operation: () => Promise<{ unit: UnitStatus }>) => Promise<void>;
}) {
  const validDays = (values: readonly string[]) =>
    values.filter((day) => eventDates.includes(day)).sort();
  const [days, setDays] = useState<string[]>(() => validDays(unit.preferred_days));
  const previousSavedDays = useRef(validDays(unit.preferred_days));
  useEffect(() => {
    const savedDays = validDays(unit.preferred_days);
    setDays((current) =>
      current.join() === previousSavedDays.current.join()
        ? savedDays
        : current.filter((day) => eventDates.includes(day)).sort(),
    );
    previousSavedDays.current = savedDays;
  }, [eventDates, unit.preferred_days]);
  if (!eventDates.length) return null;
  const saved = formatDays(unit.preferred_days) || "Ikke valgt";

  if (!isBoard) {
    return (
      <p className="flex items-center gap-2 text-sm" data-testid={`preferred-days-${unit.id}`}>
        <CalendarDaysIcon aria-hidden="true" className="size-4 shrink-0" />
        <span>
          <span className="font-medium">Ønsket dag:</span> {saved}
        </span>
      </p>
    );
  }

  const changed = days.join() !== unit.preferred_days.join();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSave(() => filterApi.setPreferredDays(unit, days));
      }}
    >
      <FieldGroup>
        <FieldSet>
          <FieldLegend variant="label">Ønsket dag</FieldLegend>
          <FieldGroup className="gap-3">
            {eventDates.map((day) => {
              const id = `day-${unit.id}-${day}`;
              return (
                <Field key={day} orientation="horizontal">
                  <Checkbox
                    id={id}
                    checked={days.includes(day)}
                    disabled={disabled}
                    onCheckedChange={(checked) =>
                      setDays((current) =>
                        checked
                          ? [...current, day].sort()
                          : current.filter((value) => value !== day),
                      )
                    }
                  />
                  <FieldLabel htmlFor={id} className="font-normal">
                    {formatDay(day)}
                  </FieldLabel>
                </Field>
              );
            })}
          </FieldGroup>
        </FieldSet>
        <Button type="submit" variant="outline" disabled={disabled || !changed}>
          <SaveIcon data-icon="inline-start" />
          Lagre dager
        </Button>
      </FieldGroup>
    </form>
  );
}
