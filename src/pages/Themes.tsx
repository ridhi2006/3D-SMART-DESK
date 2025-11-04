import { Palette } from "lucide-react";
import { ThemeManager } from "@/components/interactive/ThemeManager";

const Themes = () => {
  return (
    <div className="min-h-screen pb-24 pt-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Palette className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold text-glow-cyan">Workspace Themes</h1>
          </div>
          <p className="text-muted-foreground">
            Customize your 3D desk environment with preset themes or create your own
          </p>
        </div>

        <ThemeManager />
      </div>
    </div>
  );
};

export default Themes; 