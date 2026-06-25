"use client";

export default function SkeletonCard({ height = 160 }: { height?: number }) {
  const heightClass =
    height === 40
      ? "h-10"
      : height === 60
        ? "h-[60px]"
        : height === 100
          ? "h-[100px]"
          : height === 120
            ? "h-[120px]"
            : height === 130
              ? "h-[130px]"
              : height === 160
                ? "h-40"
                : height === 180
                  ? "h-[180px]"
                  : height === 220
                    ? "h-[220px]"
                    : height === 260
                      ? "h-[260px]"
                      : height === 300
                        ? "h-[300px]"
                        : "h-[160px]";

  return (
    <div
      className={`overflow-hidden rounded-(--r-lg) border border-[color:var(--border-1)] bg-[color:var(--bg-card)] p-6 ${heightClass}`}
    >
      <div className="skeleton mb-4 h-3 w-2/5 rounded-md" />
      <div className="skeleton mb-3 h-8 w-[70%] rounded-lg" />
      <div className="skeleton h-3 w-1/2 rounded-md" />
    </div>
  );
}
