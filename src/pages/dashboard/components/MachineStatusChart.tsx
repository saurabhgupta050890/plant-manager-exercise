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
import { useSuspenseMachineStatusByCategory } from "@/queries";
import type { MachineCategory } from "@/types";
import { EmptyCard } from "@/components/card/EmptyCard";

const SHORT_CATEGORY_LABELS: Record<MachineCategory, string> = {
  "CNC Machining": "CNC",
  Assembly: "Assembly",
  Packaging: "Packaging",
  "Hydraulic Press": "Hydraulic",
  Robotics: "Robotics",
  "Quality Inspection": "Quality",
};

const chartConfig = {
  normal: {
    label: "Normal",
    color: "var(--status-normal)",
  },
  warning: {
    label: "Warning",
    color: "var(--status-warning)",
  },
  critical: {
    label: "Critical",
    color: "var(--status-critical)",
  },
} satisfies ChartConfig;

export function MachineStatusChart() {
  const { data } = useSuspenseMachineStatusByCategory();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Machine Status by Category</CardTitle>
        <CardDescription>
          Live machine health distribution across manufacturing lines
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <EmptyCard title="No machine telemetry" description="No machine categories returned." />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-70 w-full">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval={0}
                tickFormatter={(value: string) =>
                  SHORT_CATEGORY_LABELS[value as MachineCategory] ?? value
                }
              />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey="normal"
                stackId="status"
                fill="var(--color-normal)"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="warning"
                stackId="status"
                fill="var(--color-warning)"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="critical"
                stackId="status"
                fill="var(--color-critical)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
