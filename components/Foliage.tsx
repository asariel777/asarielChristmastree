import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';
import { generateFoliageData } from '../utils/geometry';

interface FoliageProps {
  treeState: TreeState;
}

// Custom Shader Material for the Morphing Foliage
const FoliageShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uMix: { value: 0 }, // 0 = Scatter, 1 = Tree
    uColorHigh: { value: new THREE.Color('#047857') }, // Emerald 700
    uColorLow: { value: new THREE.Color('#022c22') },  // Emerald 950
    uColorGold: { value: new THREE.Color('#fbbf24') }, // Amber 400
  },
  vertexShader: `
    uniform float uTime;
    uniform float uMix;
    attribute vec3 aPositionTree;
    attribute vec3 aPositionScatter;
    attribute float aRandom;
    
    varying float vRandom;
    varying float vHeight;

    void main() {
      vRandom = aRandom;
      
      // Cubic easing for the mix
      // float t = uMix < 0.5 ? 4.0 * uMix * uMix * uMix : 1.0 - pow(-2.0 * uMix + 2.0, 3.0) / 2.0;
      float t = uMix; // Linear mix here, handled by spring in JS usually, but here handled by lerp

      vec3 pos = mix(aPositionScatter, aPositionTree, t);
      
      // Add "breathing" effect
      float breath = sin(uTime * 2.0 + aRandom * 10.0) * 0.1;
      
      // Add floating noise when scattered
      float floatEffect = sin(uTime * 0.5 + aPositionScatter.y) * (1.0 - t) * 2.0;

      vec3 finalPos = pos + normal * breath;
      finalPos.y += floatEffect;

      vHeight = finalPos.y; // Pass height to fragment for gradient

      vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
      
      // Size attenuation
      // Increased base size to ~80.0 to match ornament size (~0.5-1.0 world units)
      // Standard perspective scaling: size * (scale / -z)
      gl_PointSize = (80.0 * (0.6 + 0.6 * aRandom)) * (10.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColorHigh;
    uniform vec3 uColorLow;
    uniform vec3 uColorGold;
    uniform float uTime;
    
    varying float vRandom;
    varying float vHeight;

    void main() {
      // Circular particle
      vec2 xy = gl_PointCoord.xy - vec2(0.5);
      float ll = length(xy);
      if (ll > 0.5) discard;

      // Color gradient based on height and randomness
      vec3 baseColor = mix(uColorLow, uColorHigh, vRandom);
      
      // Occasional gold sparkle
      float sparkle = step(0.98, sin(uTime * 3.0 + vRandom * 100.0));
      vec3 finalColor = mix(baseColor, uColorGold, sparkle);

      // Simple rim/glow calc
      float alpha = 1.0 - smoothstep(0.3, 0.5, ll);
      
      // Reduce alpha slightly since particles are larger and overlap more
      alpha *= 0.8;

      gl_FragColor = vec4(finalColor, alpha);
    }
  `
};

// Reduced count from 15000 to 4000 because particles are now much larger
const PARTICLE_COUNT = 4000;

export const Foliage: React.FC<FoliageProps> = ({ treeState }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  const { positionsTree, positionsScatter, randomness } = useMemo(
    () => generateFoliageData(PARTICLE_COUNT),
    []
  );

  // Target mix value based on state
  const targetMix = treeState === TreeState.TREE_SHAPE ? 1.0 : 0.0;

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Smoothly interpolate uMix
      const currentMix = shaderRef.current.uniforms.uMix.value;
      const speed = 1.5; // Morph speed
      const diff = targetMix - currentMix;
      
      // Simple frame-rate independent approach
      shaderRef.current.uniforms.uMix.value += diff * speed * delta;
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position" // Initial position (doesn't matter much as shader overrides)
          count={PARTICLE_COUNT}
          array={positionsTree}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPositionTree"
          count={PARTICLE_COUNT}
          array={positionsTree}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPositionScatter"
          count={PARTICLE_COUNT}
          array={positionsScatter}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={PARTICLE_COUNT}
          array={randomness}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        args={[FoliageShaderMaterial]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
