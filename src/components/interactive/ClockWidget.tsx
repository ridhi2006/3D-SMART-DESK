import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Clock as ClockIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const ClockWidget = () => {
  const [time, setTime] = useState(new Date());
  const [isAnalog, setIsAnalog] = useState(true);
  const [is24Hour, setIs24Hour] = useState(false);
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getTimeInTimezone = () => {
    return new Date(
      time.toLocaleString("en-US", { timeZone: timezone })
    );
  };

  const displayTime = getTimeInTimezone();
  const hours = displayTime.getHours();
  const minutes = displayTime.getMinutes();
  const seconds = displayTime.getSeconds();

  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const minuteAngle = (minutes + seconds / 60) * 6;
  const secondAngle = seconds * 6;

  const digitalTime = is24Hour
    ? `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
    : `${(hours % 12 || 12).toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;

  const timezones = [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "Europe/London",
    "Europe/Paris",
    "Asia/Tokyo",
    "Asia/Shanghai",
    "Asia/Dubai",
    "Australia/Sydney",
  ];

  return (
    <Card className="glass-strong p-4 w-64">
      <div className="flex items-center justify-between mb-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsAnalog(!isAnalog)}
          className="text-xs"
        >
          <ClockIcon className="w-3 h-3 mr-1" />
          {isAnalog ? "Analog" : "Digital"}
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Settings className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="glass-strong w-72">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>24-hour format</Label>
                <Switch checked={is24Hour} onCheckedChange={setIs24Hour} />
              </div>
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {isAnalog ? (
        <div className="relative w-40 h-40 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-primary/30 glow-cyan" />
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-3 bg-primary/50 top-2 left-1/2 -translate-x-1/2"
              style={{
                transform: `rotate(${i * 30}deg) translateY(68px)`,
                transformOrigin: "50% 100%",
              }}
            />
          ))}
          {/* Hour hand */}
          <div
            className="absolute w-2 h-12 bg-primary rounded-full top-1/2 left-1/2 origin-bottom -translate-x-1/2"
            style={{
              transform: `translateX(-50%) rotate(${hourAngle}deg)`,
              transformOrigin: "50% 100%",
            }}
          />
          {/* Minute hand */}
          <div
            className="absolute w-1.5 h-16 bg-secondary rounded-full top-1/2 left-1/2 origin-bottom -translate-x-1/2"
            style={{
              transform: `translateX(-50%) rotate(${minuteAngle}deg)`,
              transformOrigin: "50% 100%",
            }}
          />
          {/* Second hand */}
          <div
            className="absolute w-1 h-18 bg-accent rounded-full top-1/2 left-1/2 origin-bottom -translate-x-1/2"
            style={{
              transform: `translateX(-50%) rotate(${secondAngle}deg)`,
              transformOrigin: "50% 100%",
            }}
          />
          <div className="absolute w-4 h-4 bg-foreground rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-4xl font-mono font-bold text-primary text-glow-cyan">
            {digitalTime}
          </div>
          <div className="text-sm text-muted-foreground mt-2">
            {displayTime.toLocaleDateString()}
          </div>
        </div>
      )}

      <div className="text-center text-xs text-muted-foreground mt-2">
        {timezone.split("/")[1]?.replace(/_/g, " ")}
      </div>
    </Card>
  );
};
