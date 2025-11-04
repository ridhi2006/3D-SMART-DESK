import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Download, Upload, Save, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ColorTheme {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
}

const defaultThemes: ColorTheme[] = [
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    primary: "190 100% 50%",
    secondary: "280 100% 60%",
    accent: "30 100% 55%",
    background: "220 50% 5%",
    foreground: "190 100% 90%",
  },
  {
    id: "matrix",
    name: "Matrix",
    primary: "120 100% 50%",
    secondary: "120 80% 40%",
    accent: "120 60% 30%",
    background: "120 50% 5%",
    foreground: "120 100% 90%",
  },
  {
    id: "sunset",
    name: "Sunset",
    primary: "10 100% 60%",
    secondary: "40 100% 60%",
    accent: "280 60% 50%",
    background: "280 50% 10%",
    foreground: "40 100% 90%",
  },
  {
    id: "ocean",
    name: "Ocean",
    primary: "200 100% 50%",
    secondary: "180 100% 60%",
    accent: "160 80% 50%",
    background: "200 50% 8%",
    foreground: "180 100% 90%",
  },
  {
    id: "forest",
    name: "Forest",
    primary: "140 70% 50%",
    secondary: "100 60% 40%",
    accent: "60 80% 50%",
    background: "140 40% 8%",
    foreground: "140 100% 90%",
  },
  {
    id: "royal",
    name: "Royal",
    primary: "270 80% 60%",
    secondary: "320 70% 60%",
    accent: "40 100% 60%",
    background: "270 50% 10%",
    foreground: "270 100% 95%",
  },
];

export const ThemeManager = () => {
  const [activeTheme, setActiveTheme] = useState("cyberpunk");
  const [customTheme, setCustomTheme] = useState<ColorTheme>({
    id: "custom",
    name: "Custom",
    primary: "190 100% 50%",
    secondary: "280 100% 60%",
    accent: "30 100% 55%",
    background: "220 50% 5%",
    foreground: "190 100% 90%",
  });
  const [savedThemes, setSavedThemes] = useState<ColorTheme[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("smartdesk_themes");
    if (saved) {
      setSavedThemes(JSON.parse(saved));
    }
    const activeThemeId = localStorage.getItem("smartdesk_active_theme");
    if (activeThemeId) {
      setActiveTheme(activeThemeId);
      applyTheme(activeThemeId);
    }
  }, []);

  const applyTheme = (themeId: string) => {
    const theme = [...defaultThemes, ...savedThemes, customTheme].find(
      (t) => t.id === themeId
    );
    if (!theme) return;

    const root = document.documentElement;
    root.style.setProperty("--primary", theme.primary);
    root.style.setProperty("--secondary", theme.secondary);
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--background", theme.background);
    root.style.setProperty("--foreground", theme.foreground);

    setActiveTheme(themeId);
    localStorage.setItem("smartdesk_active_theme", themeId);
  };

  const saveCustomTheme = () => {
    const newTheme = {
      ...customTheme,
      id: `custom-${Date.now()}`,
      name: customTheme.name || "Custom Theme",
    };
    const updated = [...savedThemes, newTheme];
    setSavedThemes(updated);
    localStorage.setItem("smartdesk_themes", JSON.stringify(updated));
    toast({
      title: "Theme Saved",
      description: `"${newTheme.name}" has been saved to your collection.`,
    });
  };

  const exportThemes = () => {
    const data = JSON.stringify(savedThemes, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "smartdesk-themes.json";
    a.click();
    toast({
      title: "Themes Exported",
      description: "Your custom themes have been exported.",
    });
  };

  const importThemes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        setSavedThemes([...savedThemes, ...imported]);
        localStorage.setItem(
          "smartdesk_themes",
          JSON.stringify([...savedThemes, ...imported])
        );
        toast({
          title: "Themes Imported",
          description: `${imported.length} theme(s) imported successfully.`,
        });
      } catch (error) {
        toast({
          title: "Import Failed",
          description: "Invalid theme file format.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Preset Themes */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Preset Themes</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {defaultThemes.map((theme) => (
            <Card
              key={theme.id}
              className={`glass-strong p-4 cursor-pointer transition-all ${
                activeTheme === theme.id ? "glow-cyan border-primary" : ""
              }`}
              onClick={() => applyTheme(theme.id)}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">{theme.name}</h4>
                {activeTheme === theme.id && (
                  <Badge className="bg-primary/20 text-primary">
                    <Check className="w-3 h-3" />
                  </Badge>
                )}
              </div>
              <div className="flex gap-2">
                {[theme.primary, theme.secondary, theme.accent].map((color, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded border-2 border-foreground/20"
                    style={{ backgroundColor: `hsl(${color})` }}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Custom Theme Creator */}
      <Card className="glass-strong p-6">
        <h3 className="text-lg font-semibold mb-4">Custom Theme</h3>
        <div className="space-y-4">
          <div>
            <Label>Theme Name</Label>
            <Input
              value={customTheme.name}
              onChange={(e) =>
                setCustomTheme({ ...customTheme, name: e.target.value })
              }
              placeholder="My Custom Theme"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {["primary", "secondary", "accent", "background", "foreground"].map(
              (key) => (
                <div key={key}>
                  <Label className="capitalize">{key}</Label>
                  <Input
                    value={customTheme[key as keyof ColorTheme]}
                    onChange={(e) =>
                      setCustomTheme({ ...customTheme, [key]: e.target.value })
                    }
                    placeholder="190 100% 50%"
                  />
                </div>
              )
            )}
          </div>
          <div className="flex gap-3">
            <Button onClick={saveCustomTheme} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Save Theme
            </Button>
            <Button
              onClick={() => applyTheme("custom")}
              variant="secondary"
              className="flex-1"
            >
              Preview
            </Button>
          </div>
        </div>
      </Card>

      {/* Saved Themes */}
      {savedThemes.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Your Saved Themes</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {savedThemes.map((theme) => (
              <Card
                key={theme.id}
                className={`glass-strong p-4 cursor-pointer transition-all ${
                  activeTheme === theme.id ? "glow-cyan border-primary" : ""
                }`}
                onClick={() => applyTheme(theme.id)}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-sm">{theme.name}</h4>
                  {activeTheme === theme.id && (
                    <Badge className="bg-primary/20 text-primary">
                      <Check className="w-3 h-3" />
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  {[theme.primary, theme.secondary, theme.accent].map((color, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded border-2 border-foreground/20"
                      style={{ backgroundColor: `hsl(${color})` }}
                    />
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Import/Export */}
      <div className="flex gap-3">
        <Button onClick={exportThemes} variant="outline" className="flex-1">
          <Download className="w-4 h-4 mr-2" />
          Export Themes
        </Button>
        <Label htmlFor="import-themes" className="flex-1">
          <Button variant="outline" className="w-full" asChild>
            <span>
              <Upload className="w-4 h-4 mr-2" />
              Import Themes
            </span>
          </Button>
          <input
            id="import-themes"
            type="file"
            accept=".json"
            onChange={importThemes}
            className="hidden"
          />
        </Label>
      </div>
    </div>
  );
};
