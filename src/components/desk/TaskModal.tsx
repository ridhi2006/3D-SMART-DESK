// src/components/TaskModal.tsx
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

const STORAGE_KEY = "desk-tasks";

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
}

function readTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function writeTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  // notify listeners in same tab
  window.dispatchEvent(new Event("tasks-updated"));
}

export const TaskModal = ({ open, onClose }: TaskModalProps) => {
  const [tasks, setTasks] = useState<Task[]>(() => readTasks());
  const [newTask, setNewTask] = useState("");

  // Keep local list in sync if someone else updates (like Tasks.tsx)
  useEffect(() => {
    const onCustom = () => setTasks(readTasks());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setTasks(readTasks());
    };
    window.addEventListener("tasks-updated", onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("tasks-updated", onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const addTask = () => {
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      text: newTask.trim(),
      xp: 100,               // ✅ add this
      priority: "medium",
      completed: false,
      createdAt: Date.now(),
    };
    const next = [task, ...tasks];
    setTasks(next);
    writeTasks(next);
    setNewTask("");
    toast.success("Task added!");
  };

  const toggleTask = (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    setTasks(next);
    writeTasks(next);
  };

  const deleteTask = (id: string) => {
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    writeTasks(next);
    toast.success("Task deleted");
  };

  const clearCompleted = () => {
    const next = tasks.filter((t) => !t.completed);
    setTasks(next);
    writeTasks(next);
  };

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-lg max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary glow-text">Task Manager</DialogTitle>
          <div className="text-sm text-muted-foreground">
            {completedCount} of {tasks.length} completed
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add Task Input */}
          <div className="flex gap-2">
            <Input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              placeholder="Add a new task..."
              className="glass"
            />
            <Button onClick={addTask} size="icon">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* Progress Bar */}
          {tasks.length > 0 && (
            <div className="space-y-2">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                  style={{ width: `${(completedCount / tasks.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Tasks List */}
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {tasks.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No tasks yet. Add one to get started!</div>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg glass hover:bg-primary/10 transition-all group">
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => toggleTask(task.id)}
                    className="data-[state=checked]:bg-primary"
                  />
                  <span className={`flex-1 ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                    {task.text}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTask(task.id)}
                    className="hover:bg-destructive/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}
          </div>

          {/* Clear Completed */}
          {completedCount > 0 && (
            <Button variant="outline" onClick={clearCompleted} className="w-full hover:bg-destructive/20">
              Clear Completed ({completedCount})
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
