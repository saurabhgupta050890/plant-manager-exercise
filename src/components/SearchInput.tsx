import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

export interface SearchInputProps {
  value: string;
  onDebouncedChange: (value: string) => void;
  delayMs?: number;
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
}

export function SearchInput({
  value,
  onDebouncedChange,
  delayMs = 250,
  placeholder = "Search...",
  "aria-label": ariaLabel,
  className,
}: SearchInputProps) {
  const [inputValue, setInputValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (prevValue !== value) {
    setPrevValue(value);
    setInputValue(value);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [value]);

  const handleChange = (nextValue: string) => {
    setInputValue(nextValue);

    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      onDebouncedChange(nextValue);
    }, delayMs);
  };

  return (
    <Input
      type="search"
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={inputValue}
      onChange={(event) => handleChange(event.target.value)}
      className={className}
    />
  );
}
