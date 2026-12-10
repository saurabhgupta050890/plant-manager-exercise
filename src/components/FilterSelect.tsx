import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FilterSelectOption<T extends string> {
  label: string;
  value: T;
}

export interface FilterSelectProps<T extends string> {
  items: readonly FilterSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  triggerClassName?: string;
}

export function FilterSelect<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  triggerClassName,
}: FilterSelectProps<T>) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) {
          onChange(nextValue as T);
        }
      }}
    >
      <SelectTrigger aria-label={ariaLabel} className={triggerClassName}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
