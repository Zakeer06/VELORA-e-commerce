import React from "react";

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse">
          <div className="aspect-[3/4] bg-velora-stone w-full" />
          <div className="mt-4 h-3 bg-neutral-200 w-1/3" />
          <div className="mt-2 h-4 bg-neutral-200 w-3/4" />
          <div className="mt-2 h-4 bg-neutral-200 w-1/4" />
        </div>
      ))}
    </div>
  );
}
