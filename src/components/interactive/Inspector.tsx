import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { X, RotateCw, Move, Eye, EyeOff } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface InspectorProps {
  object: {
    id: string;
    label: string;
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
    color: string;
    type: string;
    visible: boolean;
  } | null;
  onClose: () => void;
  onUpdate: (id: string, property: string, value: any) => void;
}

export const Inspector = ({ object, onClose, onUpdate }: InspectorProps) => {
  if (!object) return null;

  return (
    <div className="fixed right-4 top-20 w-80 z-40 animate-slide-in-right">
      <Card className="glass-strong p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg text-primary">{object.label}</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Separator className="mb-4" />

        {/* Position */}
        <div className="space-y-3 mb-4">
          <Label className="text-sm font-semibold flex items-center gap-2">
            <Move className="h-4 w-4" />
            Position
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {["X", "Y", "Z"].map((axis, i) => (
              <div key={axis}>
                <Label className="text-xs text-muted-foreground">{axis}</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={object.position[i].toFixed(2)}
                  onChange={(e) => {
                    const newPos = [...object.position] as [number, number, number];
                    newPos[i] = parseFloat(e.target.value);
                    onUpdate(object.id, "position", newPos);
                  }}
                  className="h-8 text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Rotation */}
        <div className="space-y-3 mb-4">
          <Label className="text-sm font-semibold flex items-center gap-2">
            <RotateCw className="h-4 w-4" />
            Rotation (degrees)
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {["X", "Y", "Z"].map((axis, i) => (
              <div key={axis}>
                <Label className="text-xs text-muted-foreground">{axis}</Label>
                <Input
                  type="number"
                  step="15"
                  value={Math.round((object.rotation[i] * 180) / Math.PI)}
                  onChange={(e) => {
                    const newRot = [...object.rotation] as [number, number, number];
                    newRot[i] = (parseFloat(e.target.value) * Math.PI) / 180;
                    onUpdate(object.id, "rotation", newRot);
                  }}
                  className="h-8 text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Scale */}
        <div className="space-y-3 mb-4">
          <Label className="text-sm font-semibold">Scale</Label>
          <Input
            type="number"
            step="0.1"
            min="0.1"
            max="3"
            value={object.scale[0].toFixed(2)}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              onUpdate(object.id, "scale", [val, val, val]);
            }}
            className="h-8"
          />
        </div>

        <Separator className="mb-4" />

        {/* Visibility */}
        <div className="flex items-center justify-between mb-4">
          <Label className="text-sm font-semibold flex items-center gap-2">
            {object.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            Visibility
          </Label>
          <Switch
            checked={object.visible}
            onCheckedChange={(checked) => onUpdate(object.id, "visible", checked)}
          />
        </div>

        {/* Color */}
        <div className="space-y-2 mb-4">
          <Label className="text-sm font-semibold">Material Color</Label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={object.color}
              onChange={(e) => onUpdate(object.id, "color", e.target.value)}
              className="h-10 w-20"
            />
            <Input
              type="text"
              value={object.color}
              onChange={(e) => onUpdate(object.id, "color", e.target.value)}
              className="h-10 flex-1"
            />
          </div>
        </div>

        {/* Object Type */}
        <div className="space-y-2">
          <Label className="text-sm text-muted-foreground">Type</Label>
          <p className="text-sm font-mono">{object.type}</p>
        </div>
      </Card>
    </div>
  );
};
