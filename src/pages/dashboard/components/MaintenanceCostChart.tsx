import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { useSuspenseMaintenanceCosts } from "@/queries";
import { EmptyCard } from "@/components/card/EmptyCard";

const chartConfig = {
  preventive: {
    label: "Preventive",
    color: "var(--chart-1)",
  },
  partsCost: {
    label: "Parts",
    color: "var(--chart-2)",
  },
  corrective: {
    label: "Corrective",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

export function MaintenanceCostChart() {
  const { data } = useSuspenseMaintenanceCosts();

  const totalSpend = useMemo(() => data.reduce((sum, item) => sum + item.total, 0), [data]);
  const year = data[0]?.year;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Maintenance Cost ({year ?? "Calendar Year"})</CardTitle>
        <CardDescription>
          Monthly preventive, parts, and corrective spend ({formatCurrency(totalSpend)} YTD)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <EmptyCard
            title="No cost records"
            description="No monthly maintenance cost data found."
          />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-70 w-full">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={52}
                tickFormatter={(value: number) => formatCompactCurrency(Number(value))}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => {
                      const key = String(name ?? "");
                      const label =
                        key in chartConfig
                          ? chartConfig[key as keyof typeof chartConfig].label
                          : key;
                      return (
                        <div className="flex w-full items-center justify-between gap-4">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatCurrency(Number(value))}
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="preventive" stackId="cost" fill="var(--color-preventive)" />
              <Bar dataKey="partsCost" stackId="cost" fill="var(--color-partsCost)" />
              <Bar
                dataKey="corrective"
                stackId="cost"
                fill="var(--color-corrective)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
