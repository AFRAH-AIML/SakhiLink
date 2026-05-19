"use client";

import * as React from "react";
import { cn } from "../lib/utils";
import { TrustBadge } from "./TrustBadge";

interface ArtisanCardProps {
  name: string;
  craft: string;
  village: string;
  bio: string;
  photoUrl?: string;
  skillLevel: number;
  ordersCompleted: number;
  yearsExperience: number;
  className?: string;
  onClick?: () => void;
}

function StarRating({ level, max = 5 }: { level: number; max?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={cn("text-xs", i < level ? "text-gold" : "text-beige")}>
          ★
        </span>
      ))}
    </div>
  );
}

export function ArtisanCard({
  name,
  craft,
  village,
  bio,
  photoUrl,
  skillLevel,
  ordersCompleted,
  yearsExperience,
  className,
  onClick,
}: ArtisanCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-beige bg-white p-5 hover:shadow-md transition-all duration-300 cursor-default",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
    >
      {/* Profile */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-full bg-terracotta/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {photoUrl ? (
            <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-terracotta text-xl font-bold">{name.charAt(0)}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-charcoal truncate">{name}</h3>
          <p className="text-sm text-terracotta">{craft}</p>
          <p className="text-xs text-warm-gray mt-0.5">📍 {village}</p>
        </div>
      </div>

      {/* Bio */}
      <p className="mt-3 text-sm text-warm-gray line-clamp-2">{bio}</p>

      {/* Stats */}
      <div className="mt-4 flex items-center gap-4 text-xs text-warm-gray">
        <div className="flex flex-col items-center">
          <span className="font-semibold text-charcoal text-base">{ordersCompleted}</span>
          <span>Orders</span>
        </div>
        <div className="w-px h-8 bg-beige" />
        <div className="flex flex-col items-center">
          <span className="font-semibold text-charcoal text-base">{yearsExperience}</span>
          <span>Years</span>
        </div>
        <div className="w-px h-8 bg-beige" />
        <div className="flex flex-col">
          <StarRating level={skillLevel} />
          <span>Skill</span>
        </div>
      </div>

      {/* Trust badge */}
      <div className="mt-3">
        <TrustBadge type="women-led" size="sm" />
      </div>
    </div>
  );
}
