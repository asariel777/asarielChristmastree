export enum TreeState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface OrnamentData {
  id: number;
  type: 'gift' | 'ball' | 'star';
  color: string;
  scale: number;
  treePos: [number, number, number];
  scatterPos: [number, number, number];
  rotationOffset: [number, number, number];
}
