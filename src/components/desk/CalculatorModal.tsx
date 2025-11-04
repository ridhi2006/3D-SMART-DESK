import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface CalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

export const CalculatorModal = ({ open, onClose }: CalculatorModalProps) => {
  const [display, setDisplay] = useState("0");
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (display.indexOf(".") === -1) {
      setDisplay(display + ".");
    }
  };

  const clear = () => {
    setDisplay("0");
    setPrevValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operation) {
      const currentValue = prevValue || 0;
      let newValue = currentValue;

      switch (operation) {
        case "+":
          newValue = currentValue + inputValue;
          break;
        case "-":
          newValue = currentValue - inputValue;
          break;
        case "*":
          newValue = currentValue * inputValue;
          break;
        case "/":
          newValue = currentValue / inputValue;
          break;
        case "=":
          newValue = inputValue;
          break;
      }

      setDisplay(String(newValue));
      setPrevValue(newValue);
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const buttons = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["0", ".", "=", "+"],
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary glow-text">Calculator</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Display */}
          <div className="bg-muted/50 p-6 rounded-lg text-right">
            <div className="text-4xl font-bold text-primary tabular-nums break-all">
              {display}
            </div>
          </div>

          {/* Buttons Grid */}
          <div className="space-y-2">
            {/* Clear Button */}
            <Button
              onClick={clear}
              className="w-full bg-destructive hover:bg-destructive/80"
            >
              Clear
            </Button>

            {/* Number and Operation Buttons */}
            {buttons.map((row, i) => (
              <div key={i} className="grid grid-cols-4 gap-2">
                {row.map((btn) => (
                  <Button
                    key={btn}
                    onClick={() => {
                      if (btn === "=") {
                        performOperation("=");
                      } else if (["+", "-", "*", "/"].includes(btn)) {
                        performOperation(btn);
                      } else if (btn === ".") {
                        inputDecimal();
                      } else {
                        inputDigit(btn);
                      }
                    }}
                    variant={["+", "-", "*", "/", "="].includes(btn) ? "default" : "secondary"}
                    className={`h-14 text-xl ${
                      btn === "0" ? "col-span-1" : ""
                    }`}
                  >
                    {btn}
                  </Button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
