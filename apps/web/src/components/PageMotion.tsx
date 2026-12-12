'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function PageMotion(){
  const pathname=usePathname();
  useEffect(()=>{
    const main=document.querySelector<HTMLElement>('.route-shell');
    if(!main)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bookingOrAdmin=pathname==='/appointment'||pathname.startsWith('/admin');
    let transitionTimer=0;
    if(!reduced&&!bookingOrAdmin){
      main.classList.remove('page-enter');
      void main.offsetWidth;
      main.classList.add('page-enter');
      transitionTimer=window.setTimeout(()=>main.classList.remove('page-enter'),420);
    }
    const sections=[...main.querySelectorAll<HTMLElement>(':scope > section, :scope > div > section')];
    if(!reduced&&!bookingOrAdmin&&'IntersectionObserver' in window){
      const reveal=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(entry.isIntersecting){entry.target.classList.add('is-visible');reveal.unobserve(entry.target);}
        }
      },{rootMargin:'0px 0px -10% 0px',threshold:.08});
      sections.forEach((section,index)=>{
        if(section.classList.contains('hero'))return;
        section.classList.add('scroll-reveal');
        section.style.setProperty('--reveal-delay',`${Math.min(index%3,2)*70}ms`);
        if(section.getBoundingClientRect().top<innerHeight*.82)section.classList.add('is-visible');
        else reveal.observe(section);
      });
      if(pathname==='/'){
        const cards=[...main.querySelectorAll<HTMLElement>('.treatment-card')];
        const handleMove=(event:PointerEvent)=>{
          const card=event.currentTarget as HTMLElement,rect=card.getBoundingClientRect();
          const x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
          card.style.setProperty('--card-tilt-x',`${-y*5}deg`);card.style.setProperty('--card-tilt-y',`${x*6}deg`);
        };
        const reset=(event:PointerEvent)=>{const card=event.currentTarget as HTMLElement;card.style.setProperty('--card-tilt-x','0deg');card.style.setProperty('--card-tilt-y','0deg');};
        cards.forEach(card=>{card.addEventListener('pointermove',handleMove);card.addEventListener('pointerleave',reset);});
        const hero=main.querySelector<HTMLElement>('.hero');
        let frame=0;
        const parallax=()=>{
          if(frame)return;
          frame=requestAnimationFrame(()=>{frame=0;if(!hero)return;const top=hero.getBoundingClientRect().top;hero.style.setProperty('--hero-parallax',`${Math.max(-18,Math.min(38,-top*.12))}px`);});
        };
        if(hero){window.addEventListener('scroll',parallax,{passive:true});parallax();}
        return()=>{reveal.disconnect();cards.forEach(card=>{card.removeEventListener('pointermove',handleMove);card.removeEventListener('pointerleave',reset);});if(hero)window.removeEventListener('scroll',parallax);if(frame)cancelAnimationFrame(frame);window.clearTimeout(transitionTimer);main.classList.remove('page-enter');};
      }
      return()=>{reveal.disconnect();window.clearTimeout(transitionTimer);main.classList.remove('page-enter');};
    }
    return()=>{window.clearTimeout(transitionTimer);main.classList.remove('page-enter');};
  },[pathname]);
  return null;
}
