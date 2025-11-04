import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Copy, Trash2 } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";

interface ObjectModalProps {
  open: boolean;
  onClose: () => void;
  object: {
    id: string;
    label: string;
    type: string;
    color: string;
  } | null;
  onDuplicate: () => void;
  onDelete: () => void;
  renderObject: () => JSX.Element;
}

export const ObjectModal = ({
  open,
  onClose,
  object,
  onDuplicate,
  onDelete,
  renderObject,
}: ObjectModalProps) => {
  if (!object) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary">{object.label}</DialogTitle>
          <DialogDescription>
            Type: {object.type} | Color: {object.color}
          </DialogDescription>
        </DialogHeader>

        {/* 3D Preview */}
        <div className="h-96 rounded-lg overflow-hidden border border-border/50 bg-background/50">
          <Canvas shadows>
            <PerspectiveCamera makeDefault position={[0, 2, 5]} />
            <OrbitControls enablePan={false} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
            <pointLight position={[-10, 10, -10]} intensity={0.5} color="#00D9FF" />
            {renderObject()}
          </Canvas>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button onClick={onDuplicate} className="flex-1" variant="secondary">
            <Copy className="w-4 h-4 mr-2" />
            Duplicate
          </Button>
          <Button onClick={onDelete} className="flex-1" variant="destructive">
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
