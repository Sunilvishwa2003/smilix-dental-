'use client';
import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ComponentType, ErrorInfo } from 'react';
import { modelFallbacks } from './DentalModelCanvas';

export type DentalModelMode='implant'|'braces'|'aligner'|'anatomy'|'restorative'|'filling'|'extraction'|'denture'|'laser'|'pediatric'|'cleaning'|'whitening'|'chair'|'instruments';
type Mode=DentalModelMode;
const labels:Record<Mode,string[]>={implant:['Crown','Abutment','Implant fixture'],braces:['Brackets','Archwire','Tooth row'],aligner:['Clear shell','Underlying teeth','Gingival arch'],anatomy:['Enamel','Dentin','Pulp and roots'],restorative:['Abutment crowns','Pontic','Ceramic connectors'],filling:['Prepared cavity','Composite filling','Root anatomy'],extraction:['Molar crown','Tooth roots','Forceps'],denture:['Upper denture','Acrylic base','Lower denture'],laser:['Console','Handpiece','Ceramic tip'],pediatric:['Enamel','Dentin and roots','Pulp chamber'],cleaning:['Sickle scaler','Periodontal curette','Ultrasonic scaler'],whitening:['Warmer reference','Lighter reference','Cool-light head'],chair:['Headrest and back','Seat and arms','Lift base and footrest'],instruments:['Mouth mirror','Dental explorer','Cotton pliers']};
const titles:Record<Mode,string>={implant:'Inside an implant',braces:'How braces work',aligner:'Clear aligner',anatomy:'Tooth anatomy',restorative:'Crowns and bridges',filling:'Tooth filling',extraction:'Tooth extraction',denture:'Complete dentures',laser:'Dental laser equipment',pediatric:'Pediatric tooth anatomy',cleaning:'Cleaning and scaling tools',whitening:'Teeth whitening illustration',chair:'Dental treatment chair',instruments:'Dental examination instruments'};
const descriptions:Record<Mode,string[]>={implant:['The visible replacement tooth.','The connector between crown and fixture.','The threaded implant fixture.'],braces:['Small brackets attach to each tooth.','The archwire links the brackets.','A simplified tooth row for education.'],aligner:['A clear fitted tray is shown around the teeth.','The simplified enamel forms sit beneath the tray.','The arch-shaped gum reference supports orientation.'],anatomy:['The hard outer enamel layer.','The inner dentin layer.','The central pulp and root anatomy.'],restorative:['Supporting crowns anchor the bridge.','The pontic fills the space of a missing tooth.','Ceramic connectors join the bridge components.'],filling:['The prepared area is shown in dark contrast.','Tooth-colored composite fills the prepared area.','The tooth roots are shown for context.'],extraction:['The visible molar crown.','Three simplified tooth roots.','Forceps are shown as an educational instrument.'],denture:['An upper removable denture arch.','The colored acrylic base supports the teeth.','A lower removable denture arch.'],laser:['A generic console and display illustration.','The handpiece connects to a flexible cable.','The ceramic tip sits at the end of the handpiece.'],pediatric:['The primary tooth enamel layer.','Dentin and short primary roots are shown.','A simplified pulp chamber is visible.'],cleaning:['A sickle scaler form.','A periodontal curette form.','An ultrasonic scaler form.'],whitening:['A warmer shade reference for illustration.','A lighter shade reference, not a promised result.','A generic cool-light device illustration.'],chair:['A supportive back and headrest.','The seat and arm supports.','The lift base and footrest.'],instruments:['A mouth mirror form.','A dental explorer form.','Cotton pliers form.']};
type SceneProps={mode:Mode;modelUrl?:string;paused:boolean;zoom:number;reset:number;exploded:boolean;selected:number|null;onSelect:(n:number)=>void;onReady:()=>void};
function LoadingScene(){return <div className="model-panel" aria-busy="true"><div className="model-view"><div className="tooth-fallback"><img src="/assets/models/dental-implant.webp" alt="Loading the interactive dental model"/></div></div><div className="model-info"><span className="eyebrow">LOADING INTERACTIVE MODEL</span><p className="muted">The static illustration remains available while the 3D scene loads.</p></div></div>}
const Scene=dynamic(()=>import('./DentalModelCanvas'),{ssr:false,loading:LoadingScene}) as ComponentType<SceneProps>;
class SceneBoundary extends Component<{fallback:ReactNode;children:ReactNode;onFailure:()=>void},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(_error:Error,_info:ErrorInfo){this.props.onFailure()}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function Preview({mode,error=false}:{mode:Mode;error?:boolean}){
  const [selected,setSelected]=useState<number|null>(null),[zoom,setZoom]=useState(1);
  const reset=()=>{setSelected(null);setZoom(1)};
  return <div className="model-panel"><div className="model-view"><div className="tooth-fallback"><img className="static-model-image" style={{transform:`scale(${zoom})`}} src={modelFallbacks[mode]} alt={`${titles[mode]} static educational illustration`}/></div></div><div className="model-info"><span className="eyebrow">{error?'STATIC MODEL PREVIEW':'EDUCATIONAL VIEW'}</span><h3>{titles[mode]}</h3><p>{error?'The interactive model could not load. This static illustration is available instead.':'Illustrative guide for learning; it is not a diagnosis.'}</p><p className="muted">Choose a labeled part to read about it.</p><div className="model-labels">{labels[mode].map((name,i)=><button type="button" key={name} aria-pressed={selected===i} onClick={()=>setSelected(i)}><b>0{i+1}</b> {name}</button>)}</div>{selected!==null&&<p className="hotspot-description" aria-live="polite">{descriptions[mode][selected]}</p>}<div className="model-controls"><button type="button" aria-label="Zoom out" disabled={zoom<=.7} onClick={()=>setZoom(value=>Math.max(.7,value-.15))}>−</button><button type="button" onClick={reset}>Reset view</button><button type="button" aria-label="Zoom in" disabled={zoom>=1.5} onClick={()=>setZoom(value=>Math.min(1.5,value+.15))}>+</button></div></div></div>;
}
export default function InteractiveDentalModel({mode,modelUrl}:{mode:Mode;modelUrl?:string}){
  const root=useRef<HTMLDivElement>(null);
  const [sceneFailed,setSceneFailed]=useState(false);
  const onFailure=useCallback(()=>setSceneFailed(true),[]);
  const [loadScene,setLoadScene]=useState(false),[staticOnly,setStaticOnly]=useState(false),[ready,setReady]=useState(false);
  const [paused,setPaused]=useState(false),[zoom,setZoom]=useState(1),[reset,setReset]=useState(0),[selected,setSelected]=useState<number|null>(null),[exploded,setExploded]=useState(false);
  const onReady=useCallback(()=>setReady(true),[]);
  useEffect(()=>{setReady(false);setSceneFailed(false)},[mode,modelUrl]);
  useEffect(()=>{
    const probe=document.createElement('canvas'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPaused(reduced);
    if(reduced||!probe.getContext('webgl2')){setStaticOnly(true);return;}
    if(!('IntersectionObserver' in window)){setLoadScene(true);return;}
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setLoadScene(true);observer.disconnect();}},{rootMargin:'200px'});
    if(root.current)observer.observe(root.current);
    return()=>observer.disconnect();
  },[]);
  const fallback=<Preview mode={mode} error/>;
  const resetView=()=>{setReset(value=>value+1);setZoom(1);setPaused(false);setSelected(null);setExploded(false);};
  return <div ref={root}>
    {staticOnly||!loadScene||sceneFailed?<Preview mode={mode} error={sceneFailed}/>:<div className="model-panel"><div className="model-view" aria-label={`Interactive educational ${mode} model`}>
      {!ready&&<div className="model-loading" role="status" aria-live="polite">Loading 3D model…</div>}
      <SceneBoundary key={`${mode}-${modelUrl||''}`} fallback={fallback} onFailure={onFailure}><Scene mode={mode} modelUrl={modelUrl} paused={paused} zoom={zoom} reset={reset} exploded={exploded} selected={selected} onSelect={setSelected} onReady={onReady}/></SceneBoundary>
      </div><div className="model-info"><span className="eyebrow">EDUCATIONAL 3D VIEW</span><h3>{titles[mode]}</h3><p>Drag to rotate. Use the labeled parts to explore this simplified educational illustration.</p>
        <div className="model-labels">{labels[mode].map((item,i)=><button type="button" key={item} aria-pressed={selected===i} onClick={()=>setSelected(i)}><b>0{i+1}</b> {item}</button>)}</div>{selected!==null&&<p className="hotspot-description" aria-live="polite">{descriptions[mode][selected]}</p>}
        <div className="model-controls"><button type="button" onClick={()=>setPaused(value=>!value)} aria-pressed={paused}>{paused?'Play rotation':'Pause rotation'}</button>{mode==='implant'&&<button type="button" onClick={()=>setExploded(value=>!value)} aria-pressed={exploded}>{exploded?'Assemble parts':'Explode view'}</button>}<button type="button" onClick={resetView}>Reset view</button><button type="button" onClick={()=>setZoom(value=>Math.max(.7,value-.15))} aria-label="Zoom out">−</button><button type="button" onClick={()=>setZoom(value=>Math.min(1.5,value+.15))} aria-label="Zoom in">+</button></div>
      </div></div>}
  </div>;
}
