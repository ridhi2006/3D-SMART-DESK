import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CalendarModalWithTrackingProps {
  open: boolean;
  onClose: () => void;
  userId: string | null;
}

export const CalendarModalWithTracking = ({
  open,
  onClose,
  userId,
}: CalendarModalWithTrackingProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loginDates, setLoginDates] = useState<Set<string>>(new Set());
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (open && userId) {
      fetchLoginDates();
    }
  }, [open, userId]);

  const fetchLoginDates = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from("login_tracking")
        .select("login_date")
        .eq("user_id", userId);

      if (error) throw error;

      const dates = new Set(data.map((d) => d.login_date));
      setLoginDates(dates);
    } catch (error) {
      console.error("Error fetching login dates:", error);
    }
  };

  const handleMonthChange = (direction: "prev" | "next") => {
    setIsFlipping(true);
    setTimeout(() => {
      const newMonth = new Date(currentMonth);
      if (direction === "prev") {
        newMonth.setMonth(newMonth.getMonth() - 1);
      } else {
        newMonth.setMonth(newMonth.getMonth() + 1);
      }
      setCurrentMonth(newMonth);
      setIsFlipping(false);
    }, 150);
  };

  const getDayClassName = (date: Date): string => {
    const dateStr = date.toISOString().split("T")[0];
    const today = new Date().toISOString().split("T")[0];

    if (dateStr === today) {
      return "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground";
    }

    if (loginDates.has(dateStr)) {
      return "bg-green-500/20 text-green-500 hover:bg-green-500/30";
    }

    // Check if date is in the past
    if (new Date(dateStr) < new Date(today)) {
      return "bg-red-500/20 text-red-500 hover:bg-red-500/30";
    }

    return "";
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary glow-text">
            Calendar & Login Tracker
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Month Navigation */}
          <div className="flex items-center justify-between px-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleMonthChange("prev")}
              className="hover:bg-primary/20"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h3
              className={`text-lg font-semibold transition-all duration-300 ${
                isFlipping ? "opacity-0 scale-90" : "opacity-100 scale-100"
              }`}
            >
              {currentMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleMonthChange("next")}
              className="hover:bg-primary/20"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Calendar */}
          <div
            className={`transition-all duration-300 ${
              isFlipping
                ? "opacity-0 scale-95 rotate-y-90"
                : "opacity-100 scale-100 rotate-y-0"
            }`}
          >
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              className="rounded-lg border border-border/50 bg-background/50"
              modifiers={{
                login: (date) =>
                  loginDates.has(date.toISOString().split("T")[0]),
                noLogin: (date) => {
                  const dateStr = date.toISOString().split("T")[0];
                  const today = new Date().toISOString().split("T")[0];
                  return (
                    new Date(dateStr) < new Date(today) &&
                    !loginDates.has(dateStr)
                  );
                },
              }}
              modifiersClassNames={{
                login: "bg-green-500/20 text-green-500",
                noLogin: "bg-red-500/20 text-red-500",
              }}
            />
          </div>

          {/* Legend */}
          <div className="flex gap-4 justify-center text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500" />
              <span className="text-muted-foreground">Login Day</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500" />
              <span className="text-muted-foreground">Missed Day</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-muted-foreground">Today</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
