"use client";

import * as React from "react";
import { cn } from "../lib/utils";

interface TimelineStep {
  stage: string;
  label: string;
  timestamp?: string;
  notes?: string;
  completed: boolean;
  current?: boolean;
}

interface ProductionTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

export function ProductionTimeline({ steps, className }: ProductionTimelineProps) {
  return (
    <div className={cn("space-y-0", className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <div key={step.stage} className="flex gap-4">
            {/* Line + dot */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 border-2",
                  step.completed
                    ? "bg-leaf-green text-white border-leaf-green"
                    : step.current
                    ? "bg-terracotta text-white border-terracotta animate-pulse"
                    : "bg-beige text-warm-gray border-beige"
                )}
              >
                {step.completed ? "✓" : index + 1}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "w-0.5 flex-1 mt-1 mb-1 min-h-[2rem]",
                    step.completed ? "bg-leaf-green/30" : "bg-beige"
                  )}
                />
              )}
            </div>

            {/* Content */}
            <div className={cn("pb-6 flex-1", isLast && "pb-0")}>
              <div className="flex items-start justify-between gap-2">
                <p
                  className={cn(
                    "text-sm font-medium",
                    step.completed
                      ? "text-leaf-green"
                      : step.current
                      ? "text-terracotta"
                      : "text-warm-gray"
                  )}
                >
                  {step.label}
                </p>
                {step.timestamp && (
                  <span className="text-xs text-warm-gray whitespace-nowrap">
                    {step.timestamp}
                  </span>
                )}
              </div>
              {step.notes && (
                <p className="mt-1 text-xs text-warm-gray">{step.notes}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
