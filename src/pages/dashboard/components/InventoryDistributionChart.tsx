import { useMemo } from "react";
import { Pie, PieChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatCurrency, formatNumber } from "@/lib/format";
import { useSuspenseInventoryDistribution } from "@/queries";
import type { InventoryCategory } from "@/types";
import { EmptyCard } from "@/components/card/EmptyCard";

type CategorySlug =
  | "rawMaterials"
  | "spareParts"
  | "consumables"
  | "lubricantsFluids"
  | "toolsDies"
  | "safetyGear";

const CATEGORY_TO_SLUG: Record<InventoryCategory, CategorySlug> = {
  "Raw Materials": "rawMaterials",
  "Spare Parts": "spareParts",
  Consumables: "consumables",
  "Lubricants & Fluids": "lubricantsFluids",
  "Tools & Dies": "toolsDies",
  "Safety Gear": "safetyGear",
};

const chartConfig = {
  itemCount: {
    label: "Items",
  },
  rawMaterials: {
    label: "Raw Materials",
    color: "var(--chart-1)",
  },
  spareParts: {
    label: "Spare Parts",
    color: "var(--chart-2)",
  },
  consumables: {
    label: "Consumables",
    color: "var(--chart-3)",
  },
  lubricantsFluids: {
    label: "Lubricants & Fluids",
    color: "var(--chart-4)",
  },
  toolsDies: {
    label: "Tools & Dies",
    color: "var(--chart-5)",
  },
  safetyGear: {
    label: "Safety Gear",
    color: "var(--chart-6)",
  },
} satisfies ChartConfig;

export function InventoryDistributionChart() {
  const { data } = useSuspenseInventoryDistribution();

  const chartData = useMemo(
    () =>
      data.map((point) => {
        const categoryKey = CATEGORY_TO_SLUG[point.category];
        return {
          ...point,
          categoryKey,
          fill: `var(--color-${categoryKey})`,
        };
      }),
    [data],
  );

  const totalItems = useMemo(
    () => chartData.reduce((sum, item) => sum + item.itemCount, 0),
    [chartData],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventory Distribution</CardTitle>
        <CardDescription>
          SKU breakdown across {chartData.length} inventory categories ({formatNumber(totalItems)}{" "}
          total SKUs)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <EmptyCard
            title="No inventory data"
            description="No inventory categories available to plot."
          />
        ) : (
          <ChartContainer config={chartConfig} className="mx-auto aspect-auto h-70 w-full">
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    nameKey="categoryKey"
                    hideLabel
                    formatter={(value, _name, item) => {
                      const payload = item.payload as (typeof chartData)[number] | undefined;
                      if (!payload) return null;
                      return (
                        <div className="flex w-full items-center justify-between gap-4">
                          <span className="text-muted-foreground">{payload.category}</span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatNumber(Number(value))} SKUs ·{" "}
                            {formatCurrency(payload.totalValue)}
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <Pie
                data={chartData}
                dataKey="itemCount"
                nameKey="categoryKey"
                innerRadius={56}
                outerRadius={92}
                paddingAngle={2}
                strokeWidth={2}
              />
              <ChartLegend
                content={
                  <ChartLegendContent nameKey="categoryKey" className="flex-wrap gap-y-1.5" />
                }
              />
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
