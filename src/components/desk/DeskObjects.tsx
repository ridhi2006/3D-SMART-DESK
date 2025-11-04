import { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sphere, Box, RoundedBox, Text, Torus } from "@react-three/drei";
import { Mesh, Vector3 } from "three";
import * as THREE from "three";

interface InteractiveObjectProps {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  type: "sphere" | "box" | "note" | "torus";
  label?: string;
  visible: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
  onDrag?: (position: [number, number, number]) => void;
  isSelected?: boolean;
}

const InteractiveObject = ({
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
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [lastClickTime, setLastClickTime] = useState(0);
  const { camera, gl, mouse } = useThree();

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
      groupRef.current.rotation.set(...rotation);
      groupRef.current.scale.set(...scale);
    }
  }, [position, rotation, scale]);

  useFrame((state) => {
    if (meshRef.current && (hovered || isSelected) && !isDragging) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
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

  if (!visible) return null;

  const sharedProps = {
    ref: meshRef,
    onClick: handleClick,
    onPointerDown: handlePointerDown,
    onPointerOver: () => {
      setHovered(true);
      gl.domElement.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      if (!isDragging) gl.domElement.style.cursor = "auto";
    },
    castShadow: true,
  };

  return (
    <group ref={groupRef}>
      {type === "sphere" && (
        <Sphere {...sharedProps} args={[0.5, 32, 32]}>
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
        <Box {...sharedProps} args={[0.8, 0.8, 0.8]}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered || isSelected ? 0.7 : 0.2}
            metalness={0.6}
            roughness={0.3}
          />
        </Box>
      )}

      {type === "torus" && (
        <Torus {...sharedProps} args={[0.4, 0.2, 16, 32]}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered || isSelected ? 0.7 : 0.2}
            metalness={0.7}
            roughness={0.25}
          />
        </Torus>
      )}

      {type === "note" && (
        <RoundedBox {...sharedProps} args={[1.2, 0.05, 1]} radius={0.05}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered || isSelected ? 0.5 : 0.1}
          />
        </RoundedBox>
      )}

      {label && (
        <Text
          position={[0, type === "sphere" ? 0.8 : type === "torus" ? 0.9 : 1, 0]}
          fontSize={0.2}
          color="#00D9FF"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      )}

      {isSelected && (
        <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.8, 1, 32]} />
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
    type: "sphere" | "box" | "note" | "torus";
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
        <planeGeometry args={[20, 12]} />
        <meshStandardMaterial 
          color="#0f1419"
          metalness={0.4} 
          roughness={0.6}
        />
      </mesh>

      {/* Grid Helper */}
      <gridHelper 
        args={[20, 40, "#00D9FF", "#1a1a2e"]} 
        position={[0, 0.01, 0]} 
      />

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
