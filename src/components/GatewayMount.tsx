import React, { useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const clamp = THREE.MathUtils.clamp;
const smooth = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

function wedge(start: number, end: number, inner: number, outer: number, depth: number, seed: number) {
  const shape = new THREE.Shape();
  const steps = 7;
  const chip = (i: number) => Math.sin(seed * 27.13 + i * 13.71) * .055;
  for (let i = 0; i <= steps; i++) {
    const a = start + (end - start) * i / steps + (i === 0 || i === steps ? chip(i) * .4 : 0);
    const radius = outer + chip(i);
    const x = Math.cos(a) * radius, y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = start + (end - start) * i / steps;
    const radius = inner + chip(i + 11);
    shape.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .045, bevelThickness: .045, bevelSegments: 1, curveSegments: 4 });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function Gateway({ onReady, onLost }: {onReady: () => void; onLost: () => void}) {
  const group = useRef<THREE.Group>(null);
  const { camera, gl, invalidate } = useThree();
  const pieces = useMemo(() => Array.from({length: 22}, (_, i) => {
    const angle = i * Math.PI * 2 / 22;
    const end = angle + Math.PI * 2 / 22;
    return { angle, stone: wedge(angle + .016, end - .015, 2.27, 3.02 + (i % 4) * .05, .70 + (i % 4) * .10, i), band: wedge(angle + .028, end - .03, 2.13, 2.28, .78, i + 31), outer: wedge(angle + .035, end - .045, 3.05, 3.15 + (i % 3) * .04, .35, i + 51), offset: .22 + (i % 5) * .09 };
  }), []);
  useEffect(() => () => pieces.forEach(piece => {piece.stone.dispose();piece.band.dispose();piece.outer.dispose();}), [pieces]);
  useEffect(() => {
    let scheduled = 0;
    const update = () => {
      scheduled = 0;
      const section = document.querySelector<HTMLElement>('.cinematic');
      if (!section || !group.current) return;
      const range = Math.max(1, section.offsetHeight - innerHeight);
      const progress = clamp(-section.getBoundingClientRect().top / range, 0, 1);
      const assembly = smooth((progress - .08) / .38);
      group.current.children.forEach((child, i) => {
        const piece = pieces[i];
        const separation = (1 - assembly) * piece.offset + (i % 6 === 0 ? .10 : 0);
        child.position.set(Math.cos(piece.angle) * separation, Math.sin(piece.angle) * separation, (1 - assembly) * ((i % 3) - 1) * .3);
        child.rotation.z = (1 - assembly) * ((i % 2 ? 1 : -1) * .035);
      });
      const passage = smooth((progress - .52) / .48);
      camera.position.z = 10 - passage * 9.2;
      camera.position.x = passage * 1.7; camera.lookAt(passage * 1.7, 0, -2); camera.updateProjectionMatrix();
      invalidate();
    };
    const queue = () => { const rect = document.querySelector('.cinematic')?.getBoundingClientRect(); if (!scheduled && !document.hidden && rect && rect.bottom > 0 && rect.top < innerHeight) scheduled = requestAnimationFrame(update); };
    const lost = (event: Event) => { event.preventDefault(); onLost(); };
    window.addEventListener('scroll', queue, {passive:true}); window.addEventListener('resize', queue);
    document.addEventListener('visibilitychange', queue); gl.domElement.addEventListener('webglcontextlost', lost);
    update(); onReady();
    return () => { cancelAnimationFrame(scheduled); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); document.removeEventListener('visibilitychange', queue); gl.domElement.removeEventListener('webglcontextlost', lost); };
  }, [camera, gl, invalidate, onReady, onLost, pieces]);
  return <><ambientLight intensity={.42}/><directionalLight position={[-4,5,8]} color="#b8c9de" intensity={2.0}/><directionalLight position={[5,2,-2]} color="#ffc784" intensity={5}/><group ref={group} position={[2.1,0,0]} rotation={[.08,-.24,-.08]}>{pieces.map((piece,i)=><group key={i}><mesh geometry={piece.stone}><meshStandardMaterial color={i%3===0?'#777773':i%3===1?'#4d565c':'#706b63'} roughness={.9} metalness={.12}/></mesh><mesh geometry={piece.band} position={[0,0,.13]}><meshStandardMaterial color="#82715d" roughness={.55} metalness={.68}/></mesh><mesh geometry={piece.outer} position={[0,0,-.2]}><meshStandardMaterial color="#464a4b" roughness={.7} metalness={.4}/></mesh></group>)}</group></>;
}

export function mountGateway(element: HTMLElement, onLost: () => void) {
  const root = createRoot(element);
  const ready = () => document.documentElement.classList.add('has-webgl');
  class SceneBoundary extends React.Component<{children: React.ReactNode}, {failed: boolean}> {
    state = {failed: false};
    static getDerivedStateFromError() { return {failed: true}; }
    componentDidCatch() { document.documentElement.classList.remove('has-webgl'); }
    render() { return this.state.failed ? null : this.props.children; }
  }
  root.render(<SceneBoundary><Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,0,10],fov:42}} gl={{antialias:true, powerPreference:'high-performance'}} fallback={<span/>}><Gateway onReady={ready} onLost={onLost}/></Canvas></SceneBoundary>);
  return () => root.unmount();
}
