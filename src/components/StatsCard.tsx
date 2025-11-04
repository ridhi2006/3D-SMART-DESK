import { Card } from "./ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  value: string;
  label: string;
  icon?: LucideIcon;
  gradient?: "cyan" | "magenta" | "orange";
}

export const StatsCard = ({ value, label, icon: Icon, gradient = "cyan" }: StatsCardProps) => {
  const gradientClasses = {
    cyan: "from-primary/20 to-primary/5 border-primary/30",
    magenta: "from-secondary/20 to-secondary/5 border-secondary/30",
    orange: "from-accent/20 to-accent/5 border-accent/30"
  };

  const glowClasses = {
    cyan: "glow-cyan",
    magenta: "glow-magenta",
    orange: "glow-orange"
  };

  return (
    <Card className={`glass-strong p-6 bg-gradient-to-br ${gradientClasses[gradient]} hover:${glowClasses[gradient]} transition-all duration-300`}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-4xl font-bold text-glow-cyan">{value}</div>
        {Icon && <Icon className="h-8 w-8 text-primary opacity-50" />}
      </div>
      <div className="text-muted-foreground uppercase text-xs tracking-wider">{label}</div>
    </Card>
  );
};
