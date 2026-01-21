import { cn } from "@/lib/utils";

type RiskLevel = "Low" | "Medium" | "High";

interface RiskBadgeProps {
  level: string;
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const normalizedLevel = level as RiskLevel;
  
  const styles = {
    Low: "bg-green-100 text-green-700 border-green-200",
    Medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    High: "bg-red-100 text-red-700 border-red-200",
  };

  const currentStyle = styles[normalizedLevel] || styles.Low;

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border",
      currentStyle,
      className
    )}>
      <span className={cn(
        "w-1.5 h-1.5 rounded-full mr-1.5",
        normalizedLevel === "High" ? "bg-red-500" : 
        normalizedLevel === "Medium" ? "bg-yellow-500" : "bg-green-500"
      )} />
      {level} Risk
    </span>
  );
}
