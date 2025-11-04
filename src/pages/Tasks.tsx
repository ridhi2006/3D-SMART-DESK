// src/pages/Tasks.tsx
import { useState, useEffect } from "react";
import { Trophy, Flame, Star, Plus, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

const STORAGE_KEY = "desk-tasks";

interface Task {
  id: string; // <-- string to match TaskModal
  title: string;
  xp: number;
  priority: "high" | "medium" | "low";
  completed: boolean;
}

function readTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // normalize any old data from TaskModal
      return parsed.map((t: any) => ({
        id: t.id,
        title: t.title || t.text || "Unnamed Task",
        xp: typeof t.xp === "number" ? t.xp : 100,
        priority: t.priority || "medium",
        completed: !!t.completed,
      }));
    }
  } catch {}
  const seed: Task[] = [
    { id: "1", title: "Complete project proposal", xp: 150, priority: "high", completed: false },
    { id: "2", title: "Review pull requests", xp: 75, priority: "medium", completed: false },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}


function writeTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  // notify other components in same tab
  window.dispatchEvent(new Event("tasks-updated"));
}

export const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>(() => readTasks());
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Listen for updates from TaskModal (custom event) or other tabs (storage event)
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

  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalXP = tasks.reduce((sum, task) => (task.completed ? sum + task.xp : sum), 0);
  const currentLevel = Math.floor(totalXP / 1000) + 1;
  const xpProgress = (totalXP % 1000) / 10;

  // persist XP for other parts of app
  useEffect(() => {
    localStorage.setItem("sd_xp", String(totalXP));
  }, [totalXP]);

  const handleCompleteTask = (taskId: string) => {
    const next = tasks.map((task) => {
      if (task.id === taskId && !task.completed) {
        toast({
          title: "Task Completed! 🎉",
          description: `+${task.xp} XP earned`,
        });
        return { ...task, completed: true };
      }
      return task;
    });
    setTasks(next);
    writeTasks(next);
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      xp: 100,
      priority: "medium",
      completed: false,
    };
    const next = [newTask, ...tasks];
    setTasks(next);
    writeTasks(next);
    setNewTaskTitle("");
    setIsDialogOpen(false);
    toast({
      title: "New Mission Added! 🚀",
      description: newTask.title,
    });
  };

  return (
    <section className="py-16 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Level Card */}
          <Card className="glass border-hologram card-3d hover:glow-cyan transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Level</CardTitle>
              <Trophy className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">{currentLevel}</div>
              <Progress value={xpProgress} className="mt-3 h-2" />
              <p className="text-xs text-muted-foreground mt-2">{totalXP % 1000} / 1000 XP to next level</p>
            </CardContent>
          </Card>

          {/* Streak Card */}
          <Card className="glass border-hologram card-3d hover:glow-violet transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Streak</CardTitle>
              <Flame className="h-5 w-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-accent">28</div>
              <p className="text-xs text-muted-foreground mt-2">days in a row</p>
              <div className="flex gap-1 mt-3">
                {[...Array(7)].map((_, i) => (
                  <div key={i} className="h-8 w-full bg-accent/20 rounded animate-pulse-glow" />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Total XP Card */}
          <Card className="glass border-hologram card-3d hover:glow-magenta transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total XP</CardTitle>
              <Star className="h-5 w-5 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-secondary">{totalXP.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-2">
                {completedTasks} / {tasks.length} tasks completed
              </p>
              <div className="mt-3 text-xs">
                <span className="text-primary">Level {currentLevel}</span> Warrior
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tasks List */}
        <Card className="glass border-hologram" id="tasks-section">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-2xl font-bold">Active Missions</CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground glow-cyan">
                  <Plus className="w-4 h-4 mr-2" />
                  New Task
                </Button>
              </DialogTrigger>
              <DialogContent className="glass border-hologram">
                <DialogHeader>
                  <DialogTitle>Add New Mission</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <Input
                    placeholder="Enter task title..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                    className="glass border-hologram"
                  />
                  <Button onClick={handleAddTask} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    Add Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="space-y-4">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`glass p-4 rounded-lg border-hologram flex items-center justify-between transition-all hover:scale-[1.02] ${
                  task.completed ? "opacity-50" : ""
                }`}
              >
                <div className="flex items-center gap-4 flex-1">
                  <CheckCircle2 className={`w-6 h-6 ${task.completed ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="flex-1">
                    <h3 className={`font-medium ${task.completed ? "line-through" : ""}`}>{task.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          task.priority === "high"
                            ? "border-accent text-accent"
                            : task.priority === "medium"
                            ? "border-secondary text-secondary"
                            : "border-primary text-primary"
                        }`}
                      >
                        {task.priority}
                      </Badge>
                      <span className="text-xs text-muted-foreground">+{task.xp} XP</span>
                    </div>
                  </div>
                </div>
                {!task.completed && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="glass border-primary/50 hover:bg-primary/10"
                    onClick={() => handleCompleteTask(task.id)}
                  >
                    Complete
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default Tasks;
