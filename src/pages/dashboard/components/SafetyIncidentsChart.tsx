import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatNumber } from "@/lib/format";
import { useSuspenseSafetyIncidents24h } from "@/queries";
import { EmptyCard } from "@/components/card/EmptyCard";

const chartConfig = {
  nearMiss: {
    label: "Near Miss",
    color: "var(--chart-1)",
  },
  minor: {
    label: "Minor",
    color: "var(--status-warning)",
  },
  major: {
    label: "Major",
    color: "var(--status-critical)",
  },
} satisfies ChartConfig;

export function SafetyIncidentsChart() {
  const { data } = useSuspenseSafetyIncidents24h();

  const unresolvedCount = data.incidents.filter((incident) => !incident.resolved).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Safety Incidents (Last 24h)</CardTitle>
        <CardDescription>
          Hourly incident severity breakdown ({formatNumber(data.total)} reported)
        </CardDescription>
        <CardAction>
          <Badge variant={unresolvedCount > 0 ? "destructive" : "secondary"}>
            {unresolvedCount} open
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        {data.hourly.length === 0 ? (
          <EmptyCard
            title="No incident history"
            description="No safety incidents recorded in the last 24 hours."
          />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-70 w-full">
            <BarChart data={data.hourly} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="hour" tickLine={false} axisLine={false} tickMargin={8} interval={2} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="nearMiss" stackId="incidents" fill="var(--color-nearMiss)" />
              <Bar dataKey="minor" stackId="incidents" fill="var(--color-minor)" />
              <Bar
                dataKey="major"
                stackId="incidents"
                fill="var(--color-major)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
