import { useState, useEffect } from "react";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { Zap } from "lucide-react";

export const XPBar = () => {
  const [xp, setXp] = useState(350);
  const [level, setLevel] = useState(7);
  const xpForNextLevel = 500;
  const progress = (xp / xpForNextLevel) * 100;

  useEffect(() => {
    // Simulate XP gain
    const interval = setInterval(() => {
      setXp((prev) => {
        const newXp = prev + 5;
        if (newXp >= xpForNextLevel) {
          setLevel((l) => l + 1);
          return 0;
        }
        return newXp;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
      <div className="glass-strong rounded-2xl p-4 glow-cyan">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-primary text-primary-foreground">
              <Zap className="w-3 h-3 mr-1" />
              Level {level}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {xp} / {xpForNextLevel} XP
            </span>
          </div>
          <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
    </div>
  );
};
