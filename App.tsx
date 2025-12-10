import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { TreeState } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.SCATTERED);

  const toggleState = () => {
    setTreeState((prev) => 
      prev === TreeState.SCATTERED ? TreeState.TREE_SHAPE : TreeState.SCATTERED
    );
  };

  const isTree = treeState === TreeState.TREE_SHAPE;

  return (
    <div className="relative w-full h-screen bg-slate-950 text-amber-50 overflow-hidden">
      
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Scene treeState={treeState} />
      </div>

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-8 md:p-12">
        
        {/* Header */}
        <header className="flex justify-between items-start animate-fade-in">
          <div>
            <h1 className="lux-font text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 drop-shadow-lg">
              ASA
            </h1>
            <p className="body-font text-emerald-200/80 text-sm md:text-base tracking-[0.2em] mt-2 uppercase">
              Signature Collection
            </p>
          </div>
          <div className="hidden md:block text-right body-font text-xs text-amber-100/40">
            EST. 2024 <br />
            INTERACTIVE EXPERIENCE
          </div>
        </header>

        {/* Center/Bottom Interaction */}
        <div className="flex flex-col items-center gap-6 pb-8 pointer-events-auto">
          
          <div className={`transition-opacity duration-1000 ${isTree ? 'opacity-100' : 'opacity-0'}`}>
            <p className="lux-font text-2xl text-amber-100 text-center drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]">
              Merry Christmas
            </p>
          </div>

          <button
            onClick={toggleState}
            className="group relative px-8 py-4 bg-emerald-950/40 backdrop-blur-md border border-amber-500/30 hover:border-amber-400 rounded-full transition-all duration-500 overflow-hidden"
          >
            {/* Button Glow Effect */}
            <div className="absolute inset-0 bg-amber-400/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
            
            <span className="relative z-10 lux-font text-lg tracking-widest uppercase text-amber-100 group-hover:text-white transition-colors">
              {isTree ? 'Disperse' : 'Assemble'}
            </span>
          </button>
          
          <p className="body-font text-xs text-amber-100/30 tracking-widest uppercase">
            {isTree ? 'Viewing Signature Tree' : 'Awaiting Assembly'}
          </p>
        </div>
      </div>

      {/* CSS-based simple fade animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 1.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;