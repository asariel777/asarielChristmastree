import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { TreeState } from '../types';

interface SceneProps {
  treeState: TreeState;
}

const Lighting = () => (
  <>
    {/* Cinematic Ambient */}
    <ambientLight intensity={0.2} color="#001e10" />
    
    {/* Warm Key Light */}
    <spotLight
      position={[20, 30, 10]}
      angle={0.3}
      penumbra={0.5}
      intensity={1500}
      color="#fffbeb"
      castShadow
      shadow-bias={-0.0001}
    />
    
    {/* Rim Light for the Emerald Glint */}
    <pointLight position={[-10, 5, -10]} intensity={500} color="#6ee7b7" />
    
    {/* Inner Glow (Simulating tree lights inside) */}
    <pointLight position={[0, 0, 0]} intensity={200} distance={10} color="#fbbf24" />
  </>
);

export const Scene: React.FC<SceneProps> = ({ treeState }) => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: false, toneMappingExposure: 1.5 }}
    >
      <PerspectiveCamera makeDefault position={[0, 2, 25]} fov={40} />
      
      <color attach="background" args={['#020617']} />
      
      {/* Background Ambience */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <Lighting />
      
      <group position={[0, -5, 0]}>
        {/* Core Foliage System */}
        <Foliage treeState={treeState} />
        
        {/* Ornament Layers */}
        <Ornaments treeState={treeState} type="ball" count={150} />
        <Ornaments treeState={treeState} type="gift" count={50} />
        
        {/* Floor Reflection Plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial 
            color="#020617" 
            roughness={0.1} 
            metalness={0.8} 
            envMapIntensity={0.5}
          />
        </mesh>
      </group>

      {/* Post Processing for Cinematic Feel */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={1} 
          mipmapBlur 
          intensity={1.2} 
          radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.6} />
      </EffectComposer>

      <Environment preset="city" />
      
      <OrbitControls 
        enablePan={false} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 2}
        minDistance={10}
        maxDistance={40}
        autoRotate={treeState === TreeState.TREE_SHAPE}
        autoRotateSpeed={0.5}
      />
    </Canvas>
  );
};
