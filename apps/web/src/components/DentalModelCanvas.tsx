'use client';
import { Canvas, useFrame, useLoader, type ThreeEvent } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';

type Mode='implant'|'braces'|'aligner'|'anatomy'|'restorative'|'filling'|'extraction'|'denture'|'laser'|'pediatric'|'cleaning'|'whitening'|'chair'|'instruments';
const modelPaths:Record<Mode,string>={implant:'/models/dental-implant.glb',anatomy:'/models/tooth-anatomy.glb',restorative:'/models/crowns-bridges.glb',filling:'/models/tooth-filling.glb',extraction:'/models/tooth-extraction.glb',braces:'/models/dental-braces.glb',aligner:'/models/clear-aligner.glb',denture:'/models/complete-denture.glb',laser:'/models/laser-equipment.glb',pediatric:'/models/pediatric-anatomy.glb',cleaning:'/models/scaling-instruments.glb',whitening:'/models/teeth-whitening.glb',chair:'/models/dental-chair.glb',instruments:'/models/exam-instruments.glb'};
const modelFallbacks:Record<Mode,string>={implant:'/assets/models/dental-implant.webp',anatomy:'/assets/models/tooth-anatomy.webp',restorative:'/assets/models/crowns-bridges.webp',filling:'/assets/models/tooth-filling.webp',extraction:'/assets/models/tooth-extraction.webp',braces:'/assets/models/dental-braces.webp',aligner:'/assets/models/clear-aligner.webp',denture:'/assets/models/complete-denture.webp',laser:'/assets/models/laser-equipment.webp',pediatric:'/assets/models/pediatric-anatomy.webp',cleaning:'/assets/models/scaling-instruments.webp',whitening:'/assets/models/teeth-whitening.webp',chair:'/assets/models/dental-chair.webp',instruments:'/assets/models/exam-instruments.webp'};
function pickHotspot(name:string,mode:Mode){
  const lower=name.toLowerCase();
  if(mode==='implant') return lower.includes('crown')?0:lower.includes('abutment')||lower.includes('collar')?1:2;
  if(mode==='anatomy') return lower.includes('enamel')?0:lower.includes('dentin')?1:2;
  if(mode==='restorative') return lower.includes('pontic')?1:lower.includes('connector')?2:0;
  if(mode==='filling') return lower.includes('restoration')||lower.includes('composite')?1:lower.includes('root')?2:0;
  if(mode==='extraction') return lower.includes('forceps')?2:lower.includes('root')?1:0;
  if(mode==='braces') return lower.includes('wire')?1:lower.includes('tooth')?2:0;
  if(mode==='aligner') return lower.includes('underlying')||lower.includes('enamel')?1:lower.includes('gingival')?2:0;
  if(mode==='denture') return lower.includes('lower')?2:lower.includes('base')?1:0;
  if(mode==='laser') return lower.includes('beam')||lower.includes('tip')?2:lower.includes('handpiece')||lower.includes('cable')?1:0;
  if(mode==='pediatric') return lower.includes('enamel')?0:lower.includes('dentin')||lower.includes('root')?1:2;
  if(mode==='cleaning') return lower.includes('curette')?1:lower.includes('ultrasonic')?2:0;
  if(mode==='whitening') return lower.includes('lighter')?1:lower.includes('light')||lower.includes('lamp')?2:0;
  if(mode==='chair') return lower.includes('headrest')||lower.includes('back cushion')?0:lower.includes('seat')||lower.includes('armrest')?1:2;
  if(mode==='instruments') return lower.includes('explorer')?1:lower.includes('pliers')?2:0;
  return 0;
}
function LoadedGlb({mode,modelUrl,paused,zoom,reset,exploded,selected,onSelect,onReady}:{mode:Mode;modelUrl?:string;paused:boolean;zoom:number;reset:number;exploded:boolean;selected:number|null;onSelect:(n:number)=>void;onReady:()=>void}){
  const {scene}=useLoader(GLTFLoader,modelUrl||modelPaths[mode]);
  const model=useMemo(()=>{
    const clone=scene.clone(true);
    const bounds=new THREE.Box3().setFromObject(clone);
    const center=bounds.getCenter(new THREE.Vector3());
    clone.position.sub(center);
    clone.traverse(child=>{
      if(child instanceof THREE.Mesh){
        const copyMaterial=(source:THREE.Material)=>source.clone();
        child.material=Array.isArray(child.material)?child.material.map(copyMaterial):copyMaterial(child.material);
      }
    });
    return clone;
  },[scene,mode]);
  const group=useRef<THREE.Group>(null),drag=useRef(false),parts=useRef<{object:THREE.Object3D;base:THREE.Vector3;offset:number}[]>([]);
  useEffect(()=>{
    parts.current=[];
    model.traverse(object=>{
      if(!(object instanceof THREE.Mesh)) return;
      const n=object.name.toLowerCase();
      const offset=n.includes('crown') ? 0.70 : n.includes('abutment') ? 0.38 : n.includes('collar') ? 0.16 : n.includes('fixture')||n.includes('thread')||n.includes('tip') ? -0.24 : 0;
      parts.current.push({object,base:object.position.clone(),offset});
    });
    onReady();
  },[model,onReady]);
  useEffect(()=>{
    if(group.current) group.current.rotation.set(.08,-.3,0);
  },[reset]);
  useEffect(()=>{
    for(const {object} of parts.current){
      const materials=Array.isArray((object as THREE.Mesh).material)?(object as THREE.Mesh).material as THREE.Material[]:[(object as THREE.Mesh).material as THREE.Material];
      for(const material of materials){
        const standard=material as THREE.MeshStandardMaterial, name=object.name.toLowerCase();
        const targets:Record<Mode,string[]>={implant:['crown','abutment','fixture|thread|tip'],anatomy:['enamel','dentin','pulp'],restorative:['abutment','pontic','connector'],filling:['cavity','restoration|composite','root'],extraction:['crown','root','forceps'],braces:['bracket','wire','tooth'],aligner:['transparent fitted cap','underlying enamel','gingival'],denture:['upper','acrylic base','lower'],laser:['console|display|screen','handpiece|cable','beam|tip'],pediatric:['enamel','dentin|root','pulp'],cleaning:['sickle scaler','curette','ultrasonic'],whitening:['warmer','lighter','light|lamp'],chair:['headrest|back cushion','seat|armrest','pedestal|base|footrest'],instruments:['mirror','explorer','pliers']};
        const target=targets[mode][selected??0];
        if(standard.emissive){standard.emissive.set(selected!==null&&target.split('|').some(part=>name.includes(part))?'#1e7777':'#000000');standard.emissiveIntensity=selected===null?0:.24;}
      }
    }
  },[selected,model]);
  useFrame((_,delta)=>{
    if(group.current&&!paused&&!drag.current) group.current.rotation.y+=delta*.15;
    const ease=1-Math.exp(-6*delta);
    for(const part of parts.current){const target=part.base.clone();if(exploded)target.y+=part.offset;part.object.position.lerp(target,ease);}
  });
  const activate=(event:ThreeEvent<MouseEvent>)=>{event.stopPropagation();onSelect(pickHotspot(event.object.name,mode));};
  return <group ref={group} scale={zoom} rotation={[.08,-.3,0]} onClick={activate} onPointerDown={e=>{e.stopPropagation();drag.current=true}} onPointerUp={()=>{drag.current=false}} onPointerOut={()=>{drag.current=false}} onPointerMove={e=>{if(drag.current&&group.current)group.current.rotation.y+=e.movementX*.008}}>
    <primitive object={model}/>
  </group>;
}

function SceneContent({mode,modelUrl,paused,zoom,reset,exploded,selected,onSelect,onReady}:{mode:Mode;modelUrl?:string;paused:boolean;zoom:number;reset:number;exploded:boolean;selected:number|null;onSelect:(n:number)=>void;onReady:()=>void}){
  return <>
    <ambientLight intensity={1.35}/><directionalLight position={[3,4,6]} intensity={2.7}/><pointLight position={[-3,-2,3]} color="#65d8d4" intensity={18}/><pointLight position={[2,3,-2]} color="#ffe3ae" intensity={8}/>
    <Suspense fallback={null}><LoadedGlb mode={mode} modelUrl={modelUrl} paused={paused} zoom={zoom} reset={reset} exploded={exploded} selected={selected} onSelect={onSelect} onReady={onReady}/></Suspense>
  </>;
}
export { modelFallbacks };
export default function DentalModelCanvas({mode,modelUrl,paused,zoom,reset,exploded,selected,onSelect,onReady}:{mode:Mode;modelUrl?:string;paused:boolean;zoom:number;reset:number;exploded:boolean;selected:number|null;onSelect:(n:number)=>void;onReady:()=>void}){
  return <Canvas dpr={[1,1.3]} camera={{position:[0,0,6],fov:40}} gl={{antialias:true,alpha:true}}><SceneContent mode={mode} modelUrl={modelUrl} paused={paused} zoom={zoom} reset={reset} exploded={exploded} selected={selected} onSelect={onSelect} onReady={onReady}/></Canvas>;
}
