'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
const Scene = dynamic(() => import('./WebGLTooth'), { ssr: false });
export default function ToothScene() {
  const root=useRef<HTMLDivElement>(null),[enabled,setEnabled] = useState(false),[visible,setVisible]=useState(false);
  useEffect(() => { const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; const canvas = document.createElement('canvas'); setEnabled(!motion && window.innerWidth>=700 && !!canvas.getContext('webgl2')); if(!('IntersectionObserver' in window)){setVisible(true);return;} const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:'200px'});if(root.current)observer.observe(root.current);return()=>observer.disconnect(); }, []);
  return <div ref={root} className="tooth-canvas" role="group" aria-label={enabled&&visible?'Interactive educational tooth illustration':'Educational tooth illustration'}>{enabled&&visible ? <Scene/> : <div className="tooth-fallback" aria-hidden><picture style={{display:"contents"}}><source media="(min-width: 700px)" srcSet="/assets/models/hero-tooth-wide.webp"/><img src="/assets/models/hero-tooth.webp" alt="White molar with four rounded cusps and two curved roots" fetchPriority="high"/></picture></div>}</div>;
}
