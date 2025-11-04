import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarModalProps {
  open: boolean;
  onClose: () => void;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const CalendarModal = ({ open, onClose }: CalendarModalProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentDate(new Date(year, month - 1));
      setIsFlipping(false);
    }, 300);
  };

  const handleNextMonth = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentDate(new Date(year, month + 1));
      setIsFlipping(false);
    }, 300);
  };

  const handleDateClick = (day: number) => {
    setSelectedDate(new Date(year, month, day));
  };

  const renderCalendarDays = () => {
    const days = [];
    
    // Previous month's days
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      days.push(
        <div key={`prev-${i}`} className="p-2 text-center text-muted-foreground/40">
          {daysInPrevMonth - i}
        </div>
      );
    }
    
    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = 
        day === new Date().getDate() && 
        month === new Date().getMonth() && 
        year === new Date().getFullYear();
      
      const isSelected = 
        selectedDate &&
        day === selectedDate.getDate() &&
        month === selectedDate.getMonth() &&
        year === selectedDate.getFullYear();
      
      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          className={`
            p-2 rounded-lg transition-all duration-200 hover:bg-primary/20
            ${isToday ? "bg-primary/30 font-bold" : ""}
            ${isSelected ? "bg-primary text-primary-foreground ring-2 ring-primary" : ""}
          `}
        >
          {day}
        </button>
      );
    }
    
    return days;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary glow-text">Calendar</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Month/Year Header */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              className="hover:bg-primary/20"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            
            <div 
              className={`
                text-xl font-semibold transition-all duration-300
                ${isFlipping ? "opacity-0 scale-95" : "opacity-100 scale-100"}
              `}
            >
              {MONTHS[month]} {year}
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="hover:bg-primary/20"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Calendar Grid */}
          <div 
            className={`
              transition-all duration-300 transform
              ${isFlipping ? "opacity-0 rotate-y-90" : "opacity-100 rotate-y-0"}
            `}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {DAYS.map(day => (
                <div key={day} className="text-center text-sm font-semibold text-primary/80">
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {renderCalendarDays()}
            </div>
          </div>

          {/* Selected Date Display */}
          {selectedDate && (
            <div className="mt-4 p-3 rounded-lg glass text-center animate-fade-in">
              <p className="text-sm text-muted-foreground">Selected Date</p>
              <p className="text-lg font-semibold text-primary">
                {selectedDate.toLocaleDateString("en-US", { 
                  weekday: "long", 
                  year: "numeric", 
                  month: "long", 
                  day: "numeric" 
                })}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
