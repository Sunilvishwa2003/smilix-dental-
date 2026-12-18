// Invoke with the existing MCP Playwright runner after a11y-state-fixtures.mjs.
// Writes only synthetic references, IDs, booleans and route outcomes.
async page=>{
 page.setDefaultTimeout(10000);
 const base='http://localhost:3032',api='http://localhost:4033',control='http://127.0.0.1:4034/state';
 const report={date:new Date().toISOString(),environment:'Disposable localhost fixture only',checks:[]};
 async function record(name,details){report.checks.push({name,status:'PASS',...details});await page.evaluate(r=>localStorage.setItem('smilix-system-results',JSON.stringify(r)),report)}
 function check(value,label){if(!value)throw Error(label)}
 const postState=data=>page.request.post(control,{data});
 await postState({});
 const treatments=await(await page.request.get(api+'/api/treatments')).json();
 const doctors=await(await page.request.get(api+'/api/doctors')).json();
 const doctor=doctors[0],treatment=treatments.find(t=>t.slug==='dental-implants');
 check(treatments.length===8&&doctor&&treatment,'Expected synthetic catalog');
 try{
  const routes=['/','/about','/treatments',...treatments.map(t=>'/treatments/'+t.slug),'/doctors','/doctors/'+doctor._id,'/gallery','/appointment','/contact','/privacy'];
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const routeChecks=[];
  for(const route of routes){const r=await page.goto(base+route);check(r.status()===200,'Public route failed');check(await page.locator('h1').count()===1,'Expected one primary heading');routeChecks.push({route,status:r.status()})}
  await record('Public routes',{routes:routeChecks,runtimeErrors:errors});check(errors.length===0,'Public runtime error');
  const widths=[];
  for(const width of [320,390,768,1024,1440]){await page.setViewportSize({width,height:900});await page.goto(base+'/treatments');const cards=page.locator('.treatment-card');check(await cards.count()===8,'Expected eight treatment cards');for(const img of await cards.locator('img').all()){await img.scrollIntoViewIfNeeded();await page.waitForTimeout(60)}const images=await cards.locator('img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,5000))])));return imgs.map(i=>({src:i.getAttribute('src'),decoded:i.naturalWidth>0}))});check(images.every(i=>i.decoded),'Card image failed');check(new Set(images.map(i=>i.src)).size===8,'Card images not distinct');check(!await page.getByRole('button',{name:/View 3D/}).count(),'Card 3D control remains');check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Listing overflow');widths.push({width,images:8,overflow:false})}
  await record('Image cards and five-width layout',{widths});
  const modelRequests=[];const listener=req=>{if(/\.glb(?:\?|$)/.test(req.url()))modelRequests.push(req.url())};page.on('request',listener);
  for(const t of treatments){await page.goto(base+'/treatments/'+t.slug);check(await page.locator('canvas').count()===0,'Detail canvas remains');const links=await page.locator('a[href*="/appointment?"]').evaluateAll(a=>a.map(x=>x.getAttribute('href')));check(links.some(h=>new URL(h,'http://localhost').searchParams.get('treatment')===t._id),'Treatment booking handoff mismatch')}
  page.off('request',listener);check(modelRequests.length===0,'Unnecessary treatment GLB requests');await record('Eight detail images and booking handoffs',{routes:8,glbRequests:0});
  const denied=await page.request.get(api+'/api/admin/appointments');check(denied.status()===401,'Protected endpoint accessible');
  await page.goto(base+'/doctors/'+doctor._id);await page.locator(`a[href*="doctor=${doctor._id}"]`).first().click();check(await page.locator('#doctor').count()===0,'Unexpected initial booking step');
  await page.locator('#treatment').selectOption(treatment._id);await page.getByRole('button',{name:/Continue/}).click();check(await page.locator('#doctor').inputValue()===doctor._id,'Doctor preselection lost');await page.getByRole('button',{name:/Continue/}).click();
  const monday=new Date();monday.setUTCHours(0,0,0,0);do{monday.setUTCDate(monday.getUTCDate()+1)}while(monday.getUTCDay()!==1);const date=monday.toISOString().slice(0,10);const tuesday=new Date(monday);tuesday.setUTCDate(tuesday.getUTCDate()+1);
  await page.locator('#date').fill(tuesday.toISOString().slice(0,10));await page.getByText('No available times for this date. Choose another date.',{exact:true}).waitFor();
  await page.locator('#date').fill(date);await page.getByRole('button',{name:'10:00',exact:true}).click();await page.getByRole('button',{name:/Continue/}).click();
  await page.locator('#patientName').fill('Synthetic System QA');await page.locator('#phone').fill('+919000000001');await page.locator('#email').fill('system-booking@example.invalid');check(await page.getByRole('button',{name:/Continue/}).isDisabled(),'Consent not required');await page.locator('input[type=checkbox]').check();await page.getByRole('button',{name:/Continue/}).click();
  let posts=0;const count=req=>{if(req.method()==='POST'&&req.url()===api+'/api/appointments')posts++};page.on('request',count);await page.getByRole('button',{name:/Submit request/}).evaluate(b=>{b.click();b.click()});await page.getByRole('heading',{name:'Thank you.',exact:true}).waitFor();page.off('request',count);check(posts===1,'Duplicate booking POST');const reference=await page.locator('.booking-confirmation').innerText().then(v=>v.match(/SMX-\d{8}-[A-F0-9]{12}/)?.[0]);check(reference,'Missing reference');
  report.booking={reference,treatment:treatment._id,doctor:doctor._id,date,time:'10:00'};await record('Doctor handoff and public booking',{reference,consentRequired:true,configuredWeekday:true,unavailableWeekday:true,posts});
  await page.goto(base+'/admin');await page.locator('#adminEmail').fill('qa-audit@smilix.invalid');await page.locator('#adminPassword').fill('QA-only-Audit-Temp-2026!');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.locator('.staff-shell').waitFor();await page.getByRole('button',{name:'Appointments',exact:true}).click();await page.getByRole('button',{name:reference,exact:true}).click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'detached'});check(await page.getByRole('button',{name:reference,exact:true}).evaluate(e=>e===document.activeElement),'Appointment focus return failed');
  const list=await(await page.request.get(api+'/api/admin/appointments?search='+reference)).json();check(list.total===1,'Reference not unique');const row=list.items[0];check(row.doctor?._id===doctor._id&&row.treatment?._id===treatment._id,'Saved booking relationship mismatch');
  await record('Admin login and exact booking details',{protected401:true,referenceUnique:true,focusRestored:true});
  await page.goto(base+'/contact');await page.locator('form button[type=submit]').click();check(await page.locator('[aria-invalid=true]').count()===3,'Contact associated validation missing');await page.locator('#contact-name').fill('Synthetic System Enquiry');await page.locator('#contact-email').fill('system-contact@example.invalid');await page.locator('#contact-message').fill('Disposable system verification enquiry.');await postState({'POST /api/contact':{status:503}});await page.locator('form button[type=submit]').click();await page.getByRole('button',{name:/Retry enquiry/}).waitFor();check(await page.locator('#contact-message').inputValue()==='Disposable system verification enquiry.','Enquiry values lost');await postState({});await page.getByRole('button',{name:/Retry enquiry/}).click();await page.getByText('Enquiry received. The clinic will respond when available.',{exact:true}).waitFor();await page.goto(base+'/admin?section=enquiries');await page.getByRole('button',{name:/Synthetic System Enquiry/}).click();await page.getByRole('dialog').waitFor();check(await page.getByRole('dialog').getByText('system-contact@example.invalid',{exact:true}).count()===1,'Enquiry not in admin');await page.keyboard.press('Escape');await record('Contact validation, failure/retry and admin inbox',{invalidErrors:3,retryPreserved:true,inboxMatched:true});
  await page.goto(base+'/admin?section=content');await page.getByRole('button',{name:'+ New entry',exact:true}).click();await page.locator('#content-slug').fill('qa-system-draft');await page.locator('#content-name').fill('Synthetic System Draft');await page.locator('#content-summary').fill('Synthetic editable system-test content.');await page.getByRole('button',{name:'Save content',exact:true}).click();await page.getByText('Changes saved.',{exact:true}).waitFor();const adminTreatments=await(await page.request.get(api+'/api/admin/treatments')).json();const draft=adminTreatments.find(t=>t.slug==='qa-system-draft');check(draft&&!draft.active,'Expected private draft');check((await page.request.get(api+'/api/treatments/qa-system-draft')).status()===404,'Draft visible');await page.reload();await page.getByRole('button',{name:'Synthetic System Draft Draft',exact:true}).click();check(await page.locator('#content-summary').inputValue()==='Synthetic editable system-test content.','CMS refresh lost content');await record('CMS draft create and refresh persistence',{draftHidden:true,persisted:true});
 {const summary=page.getByText('Publication and review',{exact:true});if(!await summary.evaluate(e=>e.parentElement.open))await summary.click()}
 await page.getByLabel('Active / published',{exact:true}).check();
 await page.getByRole('button',{name:'Save content',exact:true}).click();
 await page.getByText('Changes saved.',{exact:true}).waitFor();
 check((await page.request.get(api+'/api/treatments/qa-system-draft')).status()===200,'Published treatment missing');
 await page.getByRole('button',{name:'Synthetic System Draft Published',exact:true}).click();
 {const summary=page.getByText('Publication and review',{exact:true});if(!await summary.evaluate(e=>e.parentElement.open))await summary.click()}
 await page.getByLabel('Active / published',{exact:true}).uncheck();
 await page.getByRole('button',{name:'Save content',exact:true}).click();
 await page.getByText('Changes saved.',{exact:true}).waitFor();
 check((await page.request.get(api+'/api/treatments/qa-system-draft')).status()===404,'Unpublished treatment remains visible');
 await page.getByRole('button',{name:'Synthetic System Draft Draft',exact:true}).click();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Remove entry',exact:true}).click();
 await page.getByText('Entry removed.',{exact:true}).waitFor();await page.reload();
 check(await page.getByRole('button',{name:'Synthetic System Draft Draft',exact:true}).count()===0,'Deleted draft remains');
 await record('CMS publish, unpublish and delete',{published:true,unpublished:true,deletedAfterRefresh:true});
 await page.goto(base+'/admin?section=media');
 await page.locator('#media-file').setInputFiles('apps/web/public/assets/models/dental-implant.webp');
 await page.locator('#media-alt').fill('Synthetic system-test educational implant illustration');
 await page.getByRole('button',{name:'Upload private draft',exact:true}).click();
 await page.getByText('Uploaded as a private draft. Approve it before using it on the public site.',{exact:true}).waitFor();
 const assets=await(await page.request.get(api+'/api/admin/media')).json();const asset=assets.find(x=>x.originalName==='dental-implant.webp');
 check(asset&&!asset.approved,'Upload not private');check((await page.request.get(api+'/api/media/'+asset._id)).status()===404,'Anonymous draft media visible');
 await page.getByRole('button',{name:'Approve for public use',exact:true}).click();
 await page.getByRole('button',{name:'Unpublish',exact:true}).waitFor();check((await page.request.get(api+'/api/media/'+asset._id)).status()===200,'Approved media unavailable');
 await page.getByRole('button',{name:'Unpublish',exact:true}).click();await page.getByRole('button',{name:'Approve for public use',exact:true}).waitFor();
 check((await page.request.get(api+'/api/media/'+asset._id)).status()===404,'Unpublished media visible');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Remove',exact:true}).click();await page.getByText('No media uploaded yet.',{exact:true}).waitFor();
 await record('Local image media UI lifecycle',{private404:true,approved200:true,unpublished404:true,removed:true});
 for(const width of [390,1440]){await page.setViewportSize({width,height:900});await page.goto(base+'/admin?section=media');await page.getByText('No media uploaded yet.',{exact:true}).waitFor();await page.screenshot({path:'artifacts/system-media-'+width+'.png',fullPage:true})}
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await page.getByRole('heading',{name:'Admin login',exact:true}).waitFor();
 check((await page.request.get(api+'/api/admin/appointments')).status()===401,'Logout did not protect API');
 await record('Logout and protected API',{httpStatus:401});
  return report;
 }catch(e){report.checks.push({name:'Interrupted scenario',status:'FAIL',error:e.message});await page.evaluate(r=>localStorage.setItem('smilix-system-results',JSON.stringify(r)),report);throw e}finally{await postState({})}
}
