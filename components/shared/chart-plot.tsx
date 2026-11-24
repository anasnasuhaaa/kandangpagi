"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const ChartPlot = dynamic(() => import("./trend-chart").then((module) => module.TrendChart), {
  loading: () => <Skeleton className="h-48 w-full motion-reduce:animate-none sm:h-56" aria-label="Memuat grafik" role="status" />,
});
