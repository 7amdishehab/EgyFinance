import { percent } from "@/lib/format";

/** A move in percent. The sign carries the meaning, the colour only helps. */
export default function Change({ value, className = "" }: { value: number; className?: string }) {
  const tone = value > 0 ? "text-up" : value < 0 ? "text-down" : "text-soft";
  return <span className={`num font-medium ${className || tone}`}>{percent(value)}</span>;
}
