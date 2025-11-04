import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw } from "lucide-react";

interface ClockModalProps {
  open: boolean;
  onClose: () => void;
}

export const ClockModal = ({ open, onClose }: ClockModalProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            // Play buzzer sound
            playBuzzer();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const playBuzzer = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = "square";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 2);
  };

  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();

  const formatTime = (num: number) => num.toString().padStart(2, "0");
  const formatTimerTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${formatTime(mins)}:${formatTime(secs)}`;
  };

  const startPomodoro = () => {
    setTimerSeconds(25 * 60); // 25 minutes
    setIsTimerRunning(true);
  };

  const startShortBreak = () => {
    setTimerSeconds(5 * 60); // 5 minutes
    setIsTimerRunning(true);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary glow-text">Clock & Timer</DialogTitle>
        </DialogHeader>

        <div className="space-y-8">
          {/* Current Time Display */}
          <div className="text-center space-y-2">
            <div className="text-6xl font-bold text-primary glow-text tabular-nums">
              {formatTime(hours)}:{formatTime(minutes)}:{formatTime(seconds)}
            </div>
            <div className="text-sm text-muted-foreground">
              {currentTime.toLocaleDateString("en-US", { 
                weekday: "long", 
                year: "numeric", 
                month: "long", 
                day: "numeric" 
              })}
            </div>
          </div>

          {/* Analog Clock Visualization */}
          <div className="flex justify-center">
            <div className="relative w-40 h-40 rounded-full border-4 border-primary/30 glass">
              {/* Hour Hand */}
              <div
                className="absolute top-1/2 left-1/2 origin-bottom w-1 h-12 bg-primary rounded-full -translate-x-1/2 transition-transform"
                style={{
                  transform: `translateX(-50%) rotate(${(hours % 12) * 30 + minutes * 0.5}deg)`,
                  transformOrigin: "50% 100%",
                }}
              />
              {/* Minute Hand */}
              <div
                className="absolute top-1/2 left-1/2 origin-bottom w-0.5 h-16 bg-primary rounded-full -translate-x-1/2 transition-transform"
                style={{
                  transform: `translateX(-50%) rotate(${minutes * 6}deg)`,
                  transformOrigin: "50% 100%",
                }}
              />
              {/* Second Hand */}
              <div
                className="absolute top-1/2 left-1/2 origin-bottom w-0.5 h-16 bg-accent rounded-full -translate-x-1/2 transition-transform"
                style={{
                  transform: `translateX(-50%) rotate(${seconds * 6}deg)`,
                  transformOrigin: "50% 100%",
                }}
              />
              {/* Center Dot */}
              <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-primary rounded-full -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Pomodoro Timer */}
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary tabular-nums">
                {formatTimerTime(timerSeconds)}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {isTimerRunning ? "Timer Running" : "Ready to focus"}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="default"
                className="flex-1"
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                disabled={timerSeconds === 0}
              >
                {isTimerRunning ? (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => {
                  setTimerSeconds(0);
                  setIsTimerRunning(false);
                }}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={startPomodoro}
                className="hover:bg-primary/20"
              >
                Pomodoro (25m)
              </Button>
              <Button
                variant="outline"
                onClick={startShortBreak}
                className="hover:bg-primary/20"
              >
                Break (5m)
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
