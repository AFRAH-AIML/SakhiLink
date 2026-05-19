"use client";

import * as React from "react";
import { cn } from "../lib/utils";

interface WageBreakdownProps {
  totalAmount: number;
  materials: number;
  transport: number;
  leaderFee: number;
  platformFee: number;
  artisanEarnings: number;
  artisanSplits?: Array<{
    name: string;
    craft: string;
    amount: number;
  }>;
  className?: string;
}

function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function BreakdownRow({
  label,
  amount,
  percent,
  highlight,
}: {
  label: string;
  amount: number;
  percent: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between py-2 border-b border-beige last:border-0",
        highlight && "bg-gold/5 rounded-lg px-3 -mx-3"
      )}
    >
      <div className="flex-1">
        <p className={cn("text-sm", highlight ? "font-semibold text-charcoal" : "text-warm-gray")}>
          {label}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-24 bg-beige rounded-full h-1.5">
          <div
            className={cn(
              "h-1.5 rounded-full",
              highlight ? "bg-gold" : "bg-terracotta/40"
            )}
            style={{ width: `${Math.min(percent, 100)}%` }}
          />
        </div>
        <span
          className={cn(
            "text-sm w-16 text-right",
            highlight ? "font-bold text-gold-dark" : "text-charcoal"
          )}
        >
          {formatINR(amount)}
        </span>
      </div>
    </div>
  );
}

export function WageBreakdown({
  totalAmount,
  materials,
  transport,
  leaderFee,
  platformFee,
  artisanEarnings,
  artisanSplits,
  className,
}: WageBreakdownProps) {
  const artisanPercent = Math.round((artisanEarnings / totalAmount) * 100);

  return (
    <div className={cn("rounded-2xl border border-beige bg-cream p-5", className)}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-charcoal">Wage Transparency</h3>
        <span className="text-xs text-warm-gray bg-beige px-2 py-1 rounded-full">
          Customer paid {formatINR(totalAmount)}
        </span>
      </div>

      {/* Rows */}
      <div className="space-y-0">
        <BreakdownRow
          label="Raw Materials & Supplies"
          amount={materials}
          percent={(materials / totalAmount) * 100}
        />
        <BreakdownRow
          label="Transportation & Logistics"
          amount={transport}
          percent={(transport / totalAmount) * 100}
        />
        <BreakdownRow
          label="Village Leader Coordination"
          amount={leaderFee}
          percent={(leaderFee / totalAmount) * 100}
        />
        <BreakdownRow
          label="Platform (PANS Foundation)"
          amount={platformFee}
          percent={(platformFee / totalAmount) * 100}
        />
        <BreakdownRow
          label={`Artisan Earnings (${artisanPercent}%)`}
          amount={artisanEarnings}
          percent={artisanPercent}
          highlight
        />
      </div>

      {/* Artisan splits */}
      {artisanSplits && artisanSplits.length > 0 && (
        <div className="mt-4 pt-4 border-t border-beige">
          <p className="text-xs font-medium text-warm-gray mb-3">
            How artisan earnings are split:
          </p>
          <div className="space-y-2">
            {artisanSplits.map((split, i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-charcoal">{split.name}</p>
                  <p className="text-xs text-warm-gray">{split.craft}</p>
                </div>
                <span className="text-sm font-medium text-maroon">
                  {formatINR(split.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trust note */}
      <p className="mt-4 text-xs text-warm-gray italic border-t border-beige pt-3">
        This breakdown is recorded, auditable, and available to every artisan involved in this order.
        PANS Foundation ensures every rupee is accounted for.
      </p>
    </div>
  );
}
