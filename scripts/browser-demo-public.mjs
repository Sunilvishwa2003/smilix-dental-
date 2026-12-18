async page=>{
 page.setDefaultTimeout(12000);const base='http://localhost:3010',api='http://localhost:4010';const errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
 const assert=(value,label)=>{if(!value)throw Error(label)};const report={status:'PASS',phase:'public-demo',widths:[],details:[],runtimeErrors:0};
 const treatments=await(await page.request.get(api+'/api/treatments')).json();assert(treatments.length===13,'Expected 13 services');
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.goto(base+'/treatments');assert(await page.getByLabel('Demonstration environment').count()===1,'Missing demo label');
  const cards=page.locator('.treatment-card');assert(await cards.count()===13,'Not all services appear');
  const images=await cards.locator('img').evaluateAll(async imgs=>{for(const i of imgs){i.loading='eager';await i.decode()}return imgs.map(i=>i.naturalWidth>0)});assert(images.every(Boolean),'Image failed to decode');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal page overflow');report.widths.push({width,cards:13,decodedImages:images.length,overflow:false});
 }
 await page.screenshot({path:'artifacts/demo-treatments-desktop.png',fullPage:true});
 const glbs=[];const listener=req=>{if(/\.glb(?:\?|$)/.test(req.url()))glbs.push(req.url())};page.on('request',listener);
 for(const item of treatments){const r=await page.goto(base+'/treatments/'+item.slug);assert(r.status()===200,'Service route unavailable');assert(await page.locator('h1').count()===1,'Heading missing');assert(await page.locator('canvas').count()===0,'Unexpected detail viewer');assert(await page.locator(`a[href="/appointment?treatment=${item._id}"]`).count()>0,'Booking handoff missing');await page.locator('.treatment-main-image').evaluate(async img=>{await img.decode();if(!img.naturalWidth)throw Error('No treatment image')});report.details.push({slug:item.slug,status:r.status(),image:true,bookingLink:true});}
 page.off('request',listener);assert(glbs.length===0,'Unexpected service GLB request');report.glbRequests=0;
 await page.goto(base+'/gallery');const images=await page.locator('.gallery-grid img').evaluateAll(async imgs=>{for(const i of imgs){i.loading='eager';await i.decode()}return imgs.length});assert(images===15,'Expected fifteen gallery illustrations');report.galleryImages=images;
 await page.goto(base+'/');assert(await page.locator('.screenshot-journey > li').count()===5,'Journey must have five steps');report.journeySteps=5;
 assert((await(await page.request.get(api+'/api/testimonials')).json()).length===0,'Demo endorsements must stay private');const site=await(await page.request.get(api+'/api/site-content')).json();assert(site.filter(x=>x.kind==='video').length===0,'Unsourced video leaked');report.testimonialsPublic=0;report.videosPublic=0;
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/treatments');await page.screenshot({path:'artifacts/demo-treatments-mobile.png',fullPage:true});
 page.off('pageerror',onError);assert(!errors.length,'Browser runtime error');return report;
}
