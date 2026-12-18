'use client';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Suspense, useMemo, useRef, useState } from 'react';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';

function HeroTooth(){
  const {scene}=useLoader(GLTFLoader,'/models/hero-tooth.glb');
  const object=useMemo(()=>{
    const clone=scene.clone(true),bounds=new THREE.Box3().setFromObject(clone),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
    const scale=2.40/Math.max(size.x,size.y,size.z);
    clone.scale.setScalar(scale);
    clone.position.copy(center).multiplyScalar(-scale);
    return clone;
  },[scene]);
  const group=useRef<THREE.Group>(null),[drag,setDrag]=useState(false);
  useFrame((state,delta)=>{if(group.current){if(!drag)group.current.rotation.y+=delta*.095*Math.cos(state.clock.elapsedTime*.48);group.current.position.y=Math.sin(state.clock.elapsedTime*.8)*.045;}});
  return <group ref={group} rotation={[.31,-.18,-.16]} onPointerDown={e=>{e.stopPropagation();setDrag(true)}} onPointerUp={()=>setDrag(false)} onPointerOut={()=>setDrag(false)} onPointerMove={e=>{if(drag&&group.current)group.current.rotation.y+=e.movementX*.008}}><primitive object={object}/></group>;
}
export default function WebGLTooth(){
  return <Canvas dpr={[1,1.75]} camera={{position:[0,0,5],fov:36}} gl={{antialias:true,alpha:true}}><ambientLight intensity={.98}/><directionalLight position={[-3,5,4]} intensity={2.35}/><directionalLight position={[3,1,2]} color="#ccf4ff" intensity={.85}/><pointLight position={[3,1,-2]} color="#80ebef" intensity={24}/><Suspense fallback={null}><HeroTooth/></Suspense></Canvas>;
}
