import { Link, useLocation } from "react-router-dom";
import { Sparkles, CheckSquare, Trophy, Palette, MessageSquare } from "lucide-react";
import { Button } from "./ui/button";

export const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: "/desk", label: "3D Workspace", icon: Sparkles },
    { path: "/tasks", label: "Tasks", icon: CheckSquare },
    { path: "/achievements", label: "Achievements", icon: Trophy },
    { path: "/themes", label: "Themes", icon: Palette },
    { path: "/assistant", label: "AI Assistant", icon: MessageSquare },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass-strong border-t border-primary/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-around py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={`flex flex-col items-center gap-1 h-auto py-2 px-4 ${
                    isActive ? "glow-cyan" : ""
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs">{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

