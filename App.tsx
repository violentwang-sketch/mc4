import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Loader } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Foliage } from './components/Foliage';
import { Ornaments } from './components/Ornaments';
import { ImageOrnaments } from './components/ImageOrnaments';
import { Environment } from './components/Environment';

// Boundary that catches 3D-specific errors (like textures) but allows the rest of the scene to live
class SceneErrorBoundary extends React.Component<{children: React.ReactNode, fallback?: React.ReactNode}, {hasError: boolean}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: any) {
    console.error("3D Scene Error:", error);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

const App = () => {
  const [isTree, setIsTree] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Reliable, high-quality images.
  const imageUrls = [
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80", 
    "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=600&q=80", // Replaced broken link
    "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1513297887119-d46091b24bfa?auto=format&fit=crop&w=600&q=80", // Christmas Objects
    "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=600&q=80", // Replaced failing image
  ];

  return (
    <div className="w-full h-screen bg-[#000502] relative select-none">
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 z-10 flex flex-col pointer-events-none mix-blend-difference">
        <h1 className="font-serif text-3xl md:text-5xl text-[#f3e5ab] tracking-widest uppercase">
          Merry <span className="italic font-light opacity-80">Christmas</span>
        </h1>
        <p className="text-xs md:text-sm text-[#f3e5ab] tracking-[0.4em] mt-2 opacity-60">
          INTERACTIVE MEMORIES
        </p>
      </div>

      {/* Control Button */}
      <div className="absolute bottom-12 w-full flex justify-center z-10 pointer-events-auto">
        <button
          onClick={() => setIsTree(!isTree)}
          className={`
            group relative px-8 py-4 bg-transparent border border-[#d4af37] 
            text-[#d4af37] font-serif tracking-[0.2em] text-sm transition-all duration-700
            hover:bg-[#d4af37] hover:text-[#001a10] overflow-hidden
          `}
        >
          <span className="relative z-10 uppercase transition-transform duration-500">
            {isTree ? 'Release Memories' : 'Gather Tree'}
          </span>
          <div className={`absolute inset-0 bg-[#d4af37] transform origin-left transition-transform duration-500 ease-out ${isTree ? 'scale-x-100 opacity-10' : 'scale-x-0'}`} />
        </button>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div 
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity duration-500 p-8 cursor-pointer"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[80vh] bg-[#001a10] border border-[#d4af37] p-2 shadow-[0_0_50px_rgba(212,175,55,0.2)]">
             <img 
               src={selectedImage} 
               alt="Memory" 
               className="max-h-[70vh] object-contain border border-[#d4af37]/30" 
             />
             <div className="absolute bottom-[-3rem] w-full text-center text-[#d4af37] font-serif tracking-widest text-xs">
               CLICK ANYWHERE TO CLOSE
             </div>
          </div>
        </div>
      )}

      {/* 3D Scene */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0, 25], fov: 45 }}
        gl={{ antialias: false, toneMappingExposure: 1.5 }}
      >
        <Suspense fallback={null}>
            {/* Logic Components - Robust */}
            <Foliage isTree={isTree} />
            <Ornaments isTree={isTree} type="sphere" count={150} color="#FFD700" scaleBase={0.3} />
            <Ornaments isTree={isTree} type="sphere" count={80} color="#8a0000" scaleBase={0.25} />
            <Ornaments isTree={isTree} type="box" count={60} color="#0b3d28" scaleBase={0.5} />
            <Ornaments isTree={isTree} type="star" count={1} color="#FFD700" scaleBase={1.2} />
            <Environment />

            {/* Isolating Image Loading Errors: If images fail, the tree still works */}
            <SceneErrorBoundary fallback={null}>
                <ImageOrnaments 
                  isTree={isTree} 
                  images={imageUrls} 
                  onSelect={setSelectedImage} 
                />
            </SceneErrorBoundary>
        </Suspense>

        <EffectComposer enableNormalPass={false}>
          <Bloom luminanceThreshold={0.8} mipmapBlur intensity={1.2} radius={0.6} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
      
      {/* Loading Overlay managed by Drei's Loader which hooks into Suspense */}
      <Loader 
        containerStyles={{ background: '#000502' }}
        innerStyles={{ width: '300px', height: '2px', background: '#333' }}
        barStyles={{ background: '#d4af37', height: '2px' }}
        dataStyles={{ color: '#d4af37', fontFamily: 'serif', letterSpacing: '0.2em' }}
        dataInterpolation={(p) => `LOADING MEMORIES ${p.toFixed(0)}%`}
      />

      <div className="absolute inset-0 border-[1px] border-[#d4af37] opacity-20 pointer-events-none m-4 md:m-8" />
    </div>
  );
};

export default App;