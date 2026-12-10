import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface PaginationBarProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (pageSize: number) => void;
  disabled?: boolean;
  className?: string;
}

export function PaginationBar({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  disabled = false,
  className,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(total, page * pageSize);

  const pageSizeItems = pageSizeOptions?.map((size) => ({
    label: `${size} / page`,
    value: String(size),
  }));

  const showPageNumbers = safeTotalPages > 1 && safeTotalPages <= 7;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground sm:flex-row",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="tabular-nums">
          Showing {rangeStart}–{rangeEnd} of {total}
        </span>

        {pageSizeItems && onPageSizeChange ? (
          <Select
            items={pageSizeItems}
            value={String(pageSize)}
            disabled={disabled}
            onValueChange={(value) => {
              if (value !== null) {
                const parsed = Number(value);
                if (Number.isFinite(parsed)) {
                  onPageSizeChange(parsed);
                }
              }
            }}
          >
            <SelectTrigger size="sm" aria-label="Items per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {pageSizeItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        ) : null}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon data-icon="inline-start" />
          Previous
        </Button>

        {showPageNumbers ? (
          <div className="hidden items-center gap-1 sm:flex">
            {Array.from({ length: safeTotalPages }, (_, index) => index + 1).map((pageNumber) => (
              <Button
                key={pageNumber}
                variant={pageNumber === page ? "default" : "ghost"}
                size="sm"
                className="min-w-7 px-2 tabular-nums"
                disabled={disabled}
                aria-current={pageNumber === page ? "page" : undefined}
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </Button>
            ))}
          </div>
        ) : null}

        <span className={cn("px-1.5 tabular-nums", showPageNumbers && "sm:hidden")}>
          Page {page} of {safeTotalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          disabled={disabled || page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </div>
  );
}
