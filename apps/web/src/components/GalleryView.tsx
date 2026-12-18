'use client';
import { useEffect, useRef, useState } from 'react';
import type { GalleryItem } from '../app/gallery/page';

export default function GalleryView({items}:{items:GalleryItem[]}){
  const [filter,setFilter]=useState('All'),[open,setOpen]=useState<GalleryItem|null>(null);
  const openerRef=useRef<HTMLElement|null>(null),closeRef=useRef<HTMLButtonElement|null>(null),wasOpen=useRef(false);
  const categories=['All',...new Set(items.map(x=>x.category))],shown=filter==='All'?items:items.filter(x=>x.category===filter);
  useEffect(()=>{
    if(!open){if(wasOpen.current){openerRef.current?.focus();wasOpen.current=false}return}
    wasOpen.current=true;closeRef.current?.focus();
    function onKeyDown(event:KeyboardEvent){
      if(event.key==='Escape'){event.preventDefault();setOpen(null);return}
      if(event.key!=='Tab')return;
      const dialog=document.querySelector<HTMLElement>('.lightbox[role="dialog"]');
      const focusable=dialog?[...dialog.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')]:[];
      if(!focusable.length){event.preventDefault();return}
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&(document.activeElement===first||!dialog?.contains(document.activeElement))){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&(document.activeElement===last||!dialog?.contains(document.activeElement))){event.preventDefault();first.focus()}
    }
    document.addEventListener('keydown',onKeyDown);
    return()=>document.removeEventListener('keydown',onKeyDown);
  },[open]);
  return <section className="directory"><div className="filters" role="group" aria-label="Filter gallery">{categories.map(c=><button type="button" className={filter===c?'button':'button button-secondary'} aria-pressed={filter===c} key={c} onClick={()=>setFilter(c)}>{c}</button>)}</div>{shown.length?<div className="gallery-grid">{shown.map(item=><button key={item._id} className="gallery-tile" onClick={event=>{openerRef.current=event.currentTarget;setOpen(item)}}><img src={item.image} alt=""/><strong>{item.title}</strong></button>)}</div>:<div className="panel"><h3>Gallery awaiting approved images</h3><p>Authentic clinic photographs and consented patient imagery will appear after client review.</p></div>}{open&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={open.title} onClick={event=>{if(event.target===event.currentTarget)setOpen(null)}}><button ref={closeRef} type="button" className="lightbox-close" onClick={()=>setOpen(null)} aria-label="Close image">×</button><button type="button" className="button" aria-label="Previous image" disabled={shown.length<2} onClick={()=>setOpen(shown[(shown.findIndex(x=>x._id===open._id)-1+shown.length)%shown.length])}>Previous</button><img src={open.image} alt={open.title}/><p>{open.title}</p><button type="button" className="button" aria-label="Next image" disabled={shown.length<2} onClick={()=>setOpen(shown[(shown.findIndex(x=>x._id===open._id)+1)%shown.length])}>Next</button></div>}</section>;
}
