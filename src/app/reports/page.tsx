"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { REPORTS_DATA, type ReportMetricSeries } from "@/data/mock-pos-data";

function MiniTrendChart({ series }: { series: ReportMetricSeries }) {
  const width = 320;
  const height = 100;
  const padX = 8;
  const padY = 12;
  const min = Math.min(...series.points);
  const max = Math.max(...series.points);
  const range = Math.max(max - min, 1);

  const coords = series.points.map((pt, idx) => {
    const x =
      padX + (idx / Math.max(series.points.length - 1, 1)) * (width - padX * 2);
    const y =
      height - padY - ((pt - min) / range) * (height - padY * 2);
    return { x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`;

  return (
    <div className="space-y-1.5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-24 w-full overflow-visible"
        role="img"
        aria-label={`${series.title} trend chart`}
      >
        <defs>
          <linearGradient id={`grad-${series.title}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#grad-${series.title})`} />
        <path
          d={linePath}
          fill="none"
          stroke="#2563EB"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c, idx) => (
          <circle key={idx} cx={c.x} cy={c.y} r="3" fill="#2563EB" />
        ))}
      </svg>
      <div className="flex justify-between px-1 text-[11px] text-muted-foreground">
        {series.labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

const PERIOD_LABELS: Record<"Day" | "Week" | "Month", string> = {
  Day: "28 Feb 2021",
  Week: "22 Feb 2021 - 28 Feb 2021",
  Month: "February 2021",
};

export default function ReportsPage() {
  const [period, setPeriod] = useState<"Day" | "Week" | "Month">("Week");
  const metrics = REPORTS_DATA[period];

  return (
    <div className="p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={period}
          onValueChange={(val) => setPeriod(val as "Day" | "Week" | "Month")}
        >
          <TabsList>
            <TabsTrigger value="Day">Day</TabsTrigger>
            <TabsTrigger value="Week">Week</TabsTrigger>
            <TabsTrigger value="Month">Month</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-2 py-1">
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-2 text-sm font-medium text-foreground">
            {PERIOD_LABELS[period]}
          </span>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.title} className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-foreground">
                  {metric.value}
                </p>
              </div>
              <Badge
                variant={metric.positive ? "info" : "destructive"}
                className="gap-1"
              >
                {metric.delta}
                {metric.positive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
              </Badge>
            </div>
            <MiniTrendChart series={metric} />
          </Card>
        ))}
      </div>
    </div>
  );
}
