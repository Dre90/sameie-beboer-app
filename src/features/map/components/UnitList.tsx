import { useMemo, useState } from "react";
import { MessageSquareTextIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { allUnits, isLargeUnit } from "../data/units";

type Floor = 1 | 2 | 3;

const buildingLabels = {
  A: "Bygg A",
  B: "Bygg B",
  C: "Rekkehus C",
} as const;

export function UnitList({
  selectedId,
  onSelect,
  currentFloor,
  commentedUnitIds,
  dimmedUnitIds,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  currentFloor: Floor;
  commentedUnitIds?: ReadonlySet<string>;
  /** Units outside the active filter; shown faded but still selectable. */
  dimmedUnitIds?: ReadonlySet<string>;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return allUnits;
    return allUnits.filter((u) => u.id.includes(q));
  }, [query]);

  const grouped = {
    A: filtered.filter((u) => u.building === "A"),
    B: filtered.filter((u) => u.building === "B"),
    C: filtered.filter((u) => u.building === "C"),
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <label className="block">
        <span className="sr-only">Søk etter leilighet</span>
        <Input
          type="search"
          placeholder="Søk (f.eks. B23)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto rounded-2xl border border-border bg-card p-3">
        {(["A", "B", "C"] as const).map((b) => {
          const items = grouped[b];
          if (items.length === 0) return null;
          return (
            <section key={b} className="flex flex-col gap-2">
              <h2 className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {buildingLabels[b]}
              </h2>
              <ul className="grid grid-cols-3 gap-1.5">
                {items.map((u) => {
                  const onCurrentFloor =
                    u.building === "C" || ("floor" in u && u.floor === currentFloor);
                  const isSelected = u.id === selectedId;
                  const isDimmed = dimmedUnitIds?.has(u.id) ?? false;
                  return (
                    <li key={u.id}>
                      <Button
                        variant={isSelected ? "default" : "outline"}
                        size="lg"
                        onClick={() => onSelect(u.id)}
                        aria-pressed={isSelected}
                        title={
                          u.building === "C"
                            ? `${u.label}, rekkehus`
                            : `${u.label}, ${u.floor}. etasje`
                        }
                        className={cn(
                          "w-full",
                          !isSelected &&
                            "hover:border-primary hover:bg-primary/15 hover:text-foreground",
                          !onCurrentFloor && "border-dashed",
                          isDimmed && !isSelected && "opacity-40",
                        )}
                        data-dimmed={isDimmed}
                      >
                        {u.label}
                        {isLargeUnit(u.id) && <span className="sr-only">, stor leilighet</span>}
                        {commentedUnitIds?.has(u.id) && (
                          <>
                            <MessageSquareTextIcon data-icon="inline-end" aria-hidden="true" />
                            <span className="sr-only">, har kommentar</span>
                          </>
                        )}
                        {isDimmed && <span className="sr-only">, ikke i valgt dag</span>}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {filtered.length === 0 && (
          <Empty className="p-6">
            <EmptyHeader>
              <EmptyTitle>Ingen treff</EmptyTitle>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </div>
  );
}
