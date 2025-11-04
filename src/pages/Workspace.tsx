import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Environment } from "@react-three/drei";
import { DeskObjects } from "@/components/desk/DeskObjects";
import { CalendarModalWithTracking } from "@/components/desk/CalendarModalWithTracking";
import { NotesModal } from "@/components/desk/NotesModal";
import { ClockModal } from "@/components/desk/ClockModal";
import { TaskModal } from "@/components/desk/TaskModal";
import { CalculatorModal } from "@/components/desk/CalculatorModal";
import { GameModal } from "@/components/desk/GameModal";
import { Button } from "@/components/ui/button";
import { Info, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Workspace {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  type: "sphere" | "box" | "note" | "torus";
  label: string;
  visible: boolean;
  modalType: "calendar" | "notes" | "clock" | "tasks" | "calculator" | "game";
}

const Workspace = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [objects, setObjects] = useState<Workspace[]>([
    {
      id: "calendar",
      position: [-3, 0.5, 2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#00D9FF",
      type: "box",
      label: "Calendar",
      visible: true,
      modalType: "calendar",
    },
    {
      id: "notes",
      position: [0, 0.5, 2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#FFD700",
      type: "note",
      label: "Notes",
      visible: true,
      modalType: "notes",
    },
    {
      id: "clock",
      position: [3, 0.5, 2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#FF6B6B",
      type: "torus",
      label: "Clock",
      visible: true,
      modalType: "clock",
    },
    {
      id: "tasks",
      position: [-3, 0.5, -1],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#4ECDC4",
      type: "sphere",
      label: "Tasks",
      visible: true,
      modalType: "tasks",
    },
    {
      id: "calculator",
      position: [0, 0.5, -1],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#95E1D3",
      type: "box",
      label: "Calculator",
      visible: true,
      modalType: "calculator",
    },
    {
      id: "game",
      position: [3, 0.5, -1],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#F38181",
      type: "note",
      label: "Game",
      visible: true,
      modalType: "game",
    },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(true);

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        trackLogin(session.user.id);
      } else {
        navigate("/auth");
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        trackLogin(session.user.id);
      } else {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const trackLogin = async (userId: string) => {
    const today = new Date().toISOString().split("T")[0];
    try {
      await supabase.from("login_tracking").insert({
        user_id: userId,
        login_date: today,
      });
    } catch (error) {
      // Ignore duplicate errors
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  const handleObjectClick = (id: string) => {
    setSelectedId(id);
  };

  const handleObjectDoubleClick = (id: string) => {
    const object = objects.find(obj => obj.id === id);
    if (object) {
      setActiveModal(object.modalType);
    }
  };

  const handleObjectDrag = (id: string, newPosition: [number, number, number]) => {
    setObjects(objects.map(obj => 
      obj.id === id ? { ...obj, position: newPosition } : obj
    ));
  };

  const closeModal = () => {
    setActiveModal(null);
  };

  return (
    <div className="w-full h-screen bg-background relative overflow-hidden">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 p-6 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-primary glow-text">3D Professional Desk</h1>
          <p className="text-muted-foreground mt-1">
            Welcome, {user?.email?.split("@")[0]} • Double-click objects to interact
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowInfo(!showInfo)}
            className="glass"
          >
            <Info className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleSignOut}
            className="glass hover:bg-red-500/20"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Info Panel */}
      {showInfo && (
        <div className="absolute top-24 right-6 z-10 glass-strong p-4 max-w-xs space-y-2 animate-fade-in">
          <h3 className="font-semibold text-primary">Controls:</h3>
          <ul className="text-sm space-y-1 text-muted-foreground">
            <li>• Click & drag to move objects</li>
            <li>• Double-click to open modals</li>
            <li>• Right-click & drag to rotate view</li>
            <li>• Scroll to zoom in/out</li>
          </ul>
        </div>
      )}

      {/* 3D Canvas */}
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 8, 10]} />
        <OrbitControls 
          enablePan={false}
          minDistance={5}
          maxDistance={20}
          maxPolarAngle={Math.PI / 2.2}
        />
        
        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1} 
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} color="#00D9FF" />
        <pointLight position={[10, 5, 10]} intensity={0.3} color="#0099FF" />
        
        {/* Environment */}
        <Environment preset="night" />
        
        {/* Desk Objects */}
        <DeskObjects
          objects={objects}
          selectedId={selectedId}
          onObjectClick={handleObjectClick}
          onObjectDoubleClick={handleObjectDoubleClick}
          onObjectDrag={handleObjectDrag}
        />
      </Canvas>

      {/* Modals */}
      <CalendarModalWithTracking
        open={activeModal === "calendar"}
        onClose={closeModal}
        userId={user?.id || null}
      />
      <NotesModal open={activeModal === "notes"} onClose={closeModal} />
      <ClockModal open={activeModal === "clock"} onClose={closeModal} />
      <TaskModal open={activeModal === "tasks"} onClose={closeModal} />
      <CalculatorModal open={activeModal === "calculator"} onClose={closeModal} />
      <GameModal open={activeModal === "game"} onClose={closeModal} />

      {/* Footer */}
      <footer className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 glass-strong px-6 py-3 rounded-full">
        <p className="text-sm text-muted-foreground">
          Professional 3D Workspace Experience
        </p>
      </footer>
    </div>
  );
};

export default Workspace;
