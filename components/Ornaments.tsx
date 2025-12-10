import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState, OrnamentData } from '../types';
import { getTreeSurfacePosition, getScatterPosition } from '../utils/geometry';

interface OrnamentsProps {
  treeState: TreeState;
  type: 'ball' | 'gift';
  count: number;
}

const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

export const Ornaments: React.FC<OrnamentsProps> = ({ treeState, type, count }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Memoize static data
  const data: OrnamentData[] = useMemo(() => {
    return new Array(count).fill(0).map((_, i) => {
      const isGold = Math.random() > 0.6;
      const color = isGold ? '#FFD700' : (type === 'ball' ? '#c026d3' : '#b91c1c'); // Gold, or Purple/Red
      const scale = type === 'gift' ? 0.4 + Math.random() * 0.4 : 0.2 + Math.random() * 0.3;
      
      return {
        id: i,
        type,
        color,
        scale,
        treePos: getTreeSurfacePosition(),
        scatterPos: getScatterPosition(),
        rotationOffset: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
      };
    });
  }, [count, type]);

  // Current simulation state (interpolated)
  const currentPositions = useRef<Float32Array>(new Float32Array(count * 3));
  
  // Initialize positions
  useLayoutEffect(() => {
    data.forEach((d, i) => {
      // Start scattered
      currentPositions.current[i * 3] = d.scatterPos[0];
      currentPositions.current[i * 3 + 1] = d.scatterPos[1];
      currentPositions.current[i * 3 + 2] = d.scatterPos[2];
      
      if (meshRef.current) {
        tempColor.set(d.color);
        meshRef.current.setColorAt(i, tempColor);
      }
    });
    if (meshRef.current) meshRef.current.instanceColor!.needsUpdate = true;
  }, [data]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const t = state.clock.elapsedTime;
    const isTree = treeState === TreeState.TREE_SHAPE;
    const lerpSpeed = isTree ? 2.0 : 1.0; // Form quickly, scatter slowly

    data.forEach((d, i) => {
      const idx = i * 3;
      
      // Determine target based on state
      const targetX = isTree ? d.treePos[0] : d.scatterPos[0];
      const targetY = isTree ? d.treePos[1] : d.scatterPos[1];
      const targetZ = isTree ? d.treePos[2] : d.scatterPos[2];

      // Physics/Noise addition when scattered
      const noiseX = !isTree ? Math.sin(t * 0.5 + i) * 2 : 0;
      const noiseY = !isTree ? Math.cos(t * 0.3 + i) * 2 : 0;

      // Lerp current position to target
      currentPositions.current[idx] += (targetX + noiseX - currentPositions.current[idx]) * lerpSpeed * delta;
      currentPositions.current[idx + 1] += (targetY + noiseY - currentPositions.current[idx + 1]) * lerpSpeed * delta;
      currentPositions.current[idx + 2] += (targetZ - currentPositions.current[idx + 2]) * lerpSpeed * delta;

      // Update matrix
      tempObject.position.set(
        currentPositions.current[idx],
        currentPositions.current[idx + 1],
        currentPositions.current[idx + 2]
      );
      
      // Rotation
      if (isTree) {
         // Face slightly outward or random upright when on tree
         tempObject.rotation.set(0, t * 0.2 + d.rotationOffset[1], 0);
      } else {
         // Tumble when scattered
         tempObject.rotation.set(
           t * 0.5 + d.rotationOffset[0],
           t * 0.5 + d.rotationOffset[1],
           t * 0.5 + d.rotationOffset[2]
         );
      }

      tempObject.scale.setScalar(d.scale);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
    >
      {type === 'ball' ? (
        <sphereGeometry args={[1, 32, 32]} />
      ) : (
        <boxGeometry args={[1, 1, 1]} />
      )}
      <meshStandardMaterial
        roughness={0.15}
        metalness={0.9}
        envMapIntensity={2}
      />
    </instancedMesh>
  );
};
