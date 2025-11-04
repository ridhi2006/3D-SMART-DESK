import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, X } from "lucide-react";
import { toast } from "sonner";

interface NotesModalProps {
  open: boolean;
  onClose: () => void;
}

export const NotesModal = ({ open, onClose }: NotesModalProps) => {
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem("desk-notes") || "";
  });
  const [hasChanges, setHasChanges] = useState(false);

  const handleSave = () => {
    localStorage.setItem("desk-notes", notes);
    setHasChanges(false);
    toast.success("Notes saved successfully!");
  };

  const handleChange = (value: string) => {
    setNotes(value);
    setHasChanges(true);
  };

  const handleClear = () => {
    setNotes("");
    setHasChanges(true);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary glow-text flex items-center justify-between">
            <span>Notepad</span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClear}
                className="hover:bg-destructive/20"
              >
                <X className="w-4 h-4" />
              </Button>
              {hasChanges && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleSave}
                  className="animate-glow"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Textarea
            value={notes}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Start typing your notes..."
            className="min-h-[400px] resize-none glass text-lg font-mono leading-relaxed focus:ring-2 focus:ring-primary transition-all"
            autoFocus
          />
          
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>{notes.length} characters</span>
            <span>{notes.split("\n").length} lines</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
