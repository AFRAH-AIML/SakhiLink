"use client";

import * as React from "react";
import { cn } from "../lib/utils";

interface ClusterCardProps {
  name: string;
  district: string;
  state: string;
  primaryCraft: string;
  totalArtisans: number;
  trustScore: number;
  imageUrl?: string;
  description: string;
  className?: string;
  onClick?: () => void;
}

export function ClusterCard({
  name,
  district,
  state,
  primaryCraft,
  totalArtisans,
  trustScore,
  imageUrl,
  description,
  className,
  onClick,
}: ClusterCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-beige bg-white overflow-hidden hover:shadow-lg transition-all duration-300",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
    >
      {/* Image */}
      <div className="h-40 bg-gradient-to-br from-terracotta/20 to-maroon/20 relative overflow-hidden">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl opacity-30">🏘</span>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 to-transparent p-3">
          <p className="text-white text-xs font-medium">{primaryCraft}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-charcoal">{name}</h3>
        <p className="text-xs text-warm-gray mt-0.5">
          {district}, {state}
        </p>
        <p className="text-sm text-warm-gray mt-2 line-clamp-2">{description}</p>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-warm-gray">
            <span>👩‍🎨</span>
            <span>{totalArtisans} artisans</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-gold text-xs">★</span>
            <span className="text-xs font-medium text-charcoal">{trustScore.toFixed(1)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
