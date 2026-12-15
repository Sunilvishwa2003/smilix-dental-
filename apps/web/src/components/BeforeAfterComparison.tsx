'use client';
import { useState, type CSSProperties } from 'react';

export default function BeforeAfterComparison(){
  const [position,setPosition]=useState(50);
  return <section className="before-after section" aria-labelledby="before-after-title">
    <div className="section-kicker">ILLUSTRATIVE SHADE COMPARISON</div>
    <div className="section-heading"><h2 id="before-after-title">See the <em>difference.</em></h2><p>This generated dental illustration compares two shade references. It is not a patient result or a promise of treatment outcome.</p></div>
    <div className="before-after-frame" style={{'--comparison-position':`${position}%`} as CSSProperties}>
      <div className="before-after-image after-image"><img src="/assets/models/teeth-whitening.webp" alt="" aria-hidden="true"/></div>
      <div className="before-after-image before-image" style={{clipPath:`inset(0 ${100-position}% 0 0)`}}><img src="/assets/models/teeth-whitening.webp" alt="" aria-hidden="true"/></div>
      <span className="comparison-label before-label">Before shade reference</span>
      <span className="comparison-label after-label">After shade reference</span>
      <span className="comparison-divider" aria-hidden="true"/>
    </div>
    <label className="comparison-control" htmlFor="shade-comparison-range"><span>Drag or use arrow keys to compare shades</span><input id="shade-comparison-range" type="range" min="0" max="100" step="1" value={position} aria-valuetext={`${position}% of the illustrative comparison revealed`} onChange={e=>setPosition(Number(e.target.value))}/></label>
    <p className="muted comparison-disclaimer">Illustrative only. Individual results vary; a dentist can discuss suitable options after an examination.</p>
  </section>;
}
