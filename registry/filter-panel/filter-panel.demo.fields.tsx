import type { IFilterDraft } from "@/components/filter-panel/filter-panel.interface";
import { PeriodFilter } from "@/components/period-filter/period-filter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";

import { STATUS_OPTIONS } from "./filter-panel.demo.constant";
import type { IOrderFilters } from "./filter-panel.demo.interface";

export function OrderFilterFields({
  draft,
  update,
}: IFilterDraft<IOrderFilters>) {
  const handleStatus = (next: string) => {
    const option = STATUS_OPTIONS.find(({ value }) => value === next);
    if (option) update({ status: option.value });
  };

  return (
    <>
      <RadioGroup
        aria-label="Situação"
        value={draft.status}
        onValueChange={handleStatus}
      >
        {STATUS_OPTIONS.map(({ value, label }) => (
          <Label key={value}>
            <RadioGroupItem value={value} />
            {label}
          </Label>
        ))}
      </RadioGroup>
      <div className="flex flex-col gap-2">
        <Label htmlFor="filter-panel-city">Cidade</Label>
        <Input
          id="filter-panel-city"
          value={draft.city}
          onChange={(event) => update({ city: event.target.value })}
        />
      </div>
      <PeriodFilter
        value={draft.period}
        onChange={(period) => update({ period })}
      />
      <Label>
        <Switch
          checked={draft.onlyGift}
          onCheckedChange={(onlyGift) => update({ onlyGift })}
        />
        Só presentes
      </Label>
    </>
  );
}
