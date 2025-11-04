import { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sphere, Box, RoundedBox, Text } from "@react-three/drei";
import { Mesh, Raycaster, Vector2, Vector3 } from "three";
import gsap from "gsap";

interface InteractiveObjectProps {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  type: "sphere" | "box" | "note";
  label?: string;
  visible: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
  onDragStart?: () => void;
  onDrag?: (position: [number, number, number]) => void;
  onRotate?: (rotation: [number, number, number]) => void;
  isSelected?: boolean;
}

const InteractiveObject = ({
  id,
  position,
  rotation,
  scale,
  color,
  type,
  label,
  visible,
  onClick,
  onDoubleClick,
  onDrag,
  isSelected,
}: InteractiveObjectProps) => {
  const meshRef = useRef<Mesh>(null);
  const groupRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [lastClickTime, setLastClickTime] = useState(0);
  const { camera, gl, raycaster, mouse } = useThree();

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
      groupRef.current.rotation.set(...rotation);
      groupRef.current.scale.set(...scale);
    }
  }, [position, rotation, scale]);

  useFrame((state) => {
    if (meshRef.current && hovered && !isDragging) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    const now = Date.now();
    if (now - lastClickTime < 300) {
      onDoubleClick?.();
    } else {
      onClick?.();
    }
    setLastClickTime(now);
  };

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    setIsDragging(true);
    gl.domElement.style.cursor = "grabbing";
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    gl.domElement.style.cursor = hovered ? "pointer" : "auto";
  };

  const handlePointerMove = (e: any) => {
    if (isDragging && groupRef.current && onDrag) {
      const vector = new Vector3(mouse.x, mouse.y, 0.5);
      vector.unproject(camera);
      const dir = vector.sub(camera.position).normalize();
      const distance = -camera.position.y / dir.y;
      const pos = camera.position.clone().add(dir.multiplyScalar(distance));
      
      const snappedX = Math.round(pos.x * 2) / 2;
      const snappedZ = Math.round(pos.z * 2) / 2;
      
      onDrag([snappedX, position[1], snappedZ]);
    }
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };
    }
  }, [isDragging]);

  const handleWheel = (e: WheelEvent) => {
    if (isSelected && groupRef.current) {
      const newRotation: [number, number, number] = [
        rotation[0],
        rotation[1] + (e.deltaY > 0 ? 0.1 : -0.1),
        rotation[2],
      ];
      groupRef.current.rotation.set(...newRotation);
    }
  };

  useEffect(() => {
    if (isSelected) {
      window.addEventListener("wheel", handleWheel);
      return () => window.removeEventListener("wheel", handleWheel);
    }
  }, [isSelected, rotation]);

  if (!visible) return null;

  return (
    <group ref={groupRef}>
      {type === "sphere" && (
        <Sphere
          ref={meshRef}
          args={[0.5, 32, 32]}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerOver={() => {
            setHovered(true);
            gl.domElement.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            if (!isDragging) gl.domElement.style.cursor = "auto";
          }}
          castShadow
        >
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered || isSelected ? 0.7 : 0.2}
            metalness={0.8}
            roughness={0.2}
          />
        </Sphere>
      )}

      {type === "box" && (
        <Box
          ref={meshRef}
          args={[0.8, 0.8, 0.8]}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerOver={() => {
            setHovered(true);
            gl.domElement.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            if (!isDragging) gl.domElement.style.cursor = "auto";
          }}
          castShadow
        >
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered || isSelected ? 0.7 : 0.2}
            metalness={0.6}
            roughness={0.3}
          />
        </Box>
      )}

      {type === "note" && (
        <RoundedBox
          ref={meshRef}
          args={[1.2, 0.05, 1]}
          radius={0.05}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerOver={() => {
            setHovered(true);
            gl.domElement.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            if (!isDragging) gl.domElement.style.cursor = "auto";
          }}
          castShadow
        >
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered || isSelected ? 0.5 : 0.1}
          />
        </RoundedBox>
      )}

      {label && (
        <Text
          position={[0, type === "sphere" ? 0.8 : 1, 0]}
          fontSize={0.2}
          color="#00D9FF"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      )}

      {isSelected && (
        <mesh position={[0, -0.05, 0]}>
          <ringGeometry args={[1, 1.2, 32]} />
          <meshBasicMaterial color="#00D9FF" transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
};

interface DeskObjectsProps {
  objects: Array<{
    id: string;
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
    color: string;
    type: "sphere" | "box" | "note";
    label: string;
    visible: boolean;
  }>;
  selectedId: string | null;
  onObjectClick: (id: string) => void;
  onObjectDoubleClick: (id: string) => void;
  onObjectDrag: (id: string, position: [number, number, number]) => void;
}

export const DeskObjects = ({
  objects,
  selectedId,
  onObjectClick,
  onObjectDoubleClick,
  onObjectDrag,
}: DeskObjectsProps) => {
  return (
    <>
      {/* Desk Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[15, 10]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Grid Helper for Snap */}
      <gridHelper args={[15, 30, "#00D9FF", "#1a1a2e"]} position={[0, 0.01, 0]} />

      {/* Interactive Objects */}
      {objects.map((obj) => (
        <InteractiveObject
          key={obj.id}
          {...obj}
          isSelected={selectedId === obj.id}
          onClick={() => onObjectClick(obj.id)}
          onDoubleClick={() => onObjectDoubleClick(obj.id)}
          onDrag={(pos) => onObjectDrag(obj.id, pos)}
        />
      ))}
    </>
  );
};
