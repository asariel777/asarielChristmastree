import * as THREE from 'three';

// Constants for the tree shape
const TREE_HEIGHT = 12;
const TREE_RADIUS_BASE = 4.5;
const SCATTER_RADIUS = 25;

/**
 * Returns a random point inside a cone (Tree Shape)
 */
export const getTreePosition = (): [number, number, number] => {
  const y = Math.random() * TREE_HEIGHT; // 0 to 12
  // Radius at this height (linear taper)
  // At y=0 (bottom), radius = TREE_RADIUS_BASE. At y=TREE_HEIGHT (top), radius = 0.
  const r = TREE_RADIUS_BASE * (1 - y / TREE_HEIGHT);
  
  // Random distribution within the circle at this height
  // We use sqrt(random) for uniform distribution on a disk, 
  // but for a tree, we actually want more density on the surface? 
  // Let's mix surface and volume for volume.
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.sqrt(Math.random()) * r;

  const x = dist * Math.cos(angle);
  const z = dist * Math.sin(angle);
  
  // Center the tree vertically
  return [x, y - TREE_HEIGHT / 2, z];
};

/**
 * Returns a random point on the surface/volume of the tree for ornaments (mostly surface)
 */
export const getTreeSurfacePosition = (): [number, number, number] => {
  const y = Math.random() * TREE_HEIGHT;
  const r = TREE_RADIUS_BASE * (1 - y / TREE_HEIGHT);
  
  // Push ornaments slightly outside the "foliage" radius to sit on top
  const angle = Math.random() * Math.PI * 2;
  const dist = r + 0.1; 

  const x = dist * Math.cos(angle);
  const z = dist * Math.sin(angle);
  
  return [x, y - TREE_HEIGHT / 2, z];
};

/**
 * Returns a random point inside a large sphere (Scattered Shape)
 */
export const getScatterPosition = (): [number, number, number] => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * SCATTER_RADIUS; // cbrt for uniform volume

  const sinPhi = Math.sin(phi);
  const x = r * sinPhi * Math.cos(theta);
  const y = r * sinPhi * Math.sin(theta);
  const z = r * Math.cos(phi);

  return [x, y, z];
};

/**
 * Generates attributes for foliage particles
 */
export const generateFoliageData = (count: number) => {
  const positionsTree = new Float32Array(count * 3);
  const positionsScatter = new Float32Array(count * 3);
  const randomness = new Float32Array(count); // For twinkling/breathing

  for (let i = 0; i < count; i++) {
    const tPos = getTreePosition();
    const sPos = getScatterPosition();

    positionsTree.set(tPos, i * 3);
    positionsScatter.set(sPos, i * 3);
    randomness[i] = Math.random();
  }

  return { positionsTree, positionsScatter, randomness };
};
