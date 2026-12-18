// Resume from browser-system-smoke.mjs saved results in the disposable preview.
async page=>{
 page.setDefaultTimeout(10000);
 const report=await page.evaluate(()=>JSON.parse(localStorage.getItem('smilix-system-results')));
 const base='http://localhost:3032',api='http://localhost:4033';
 const record=async(name,details)=>{report.checks.push({name,status:'PASS',...details});await page.evaluate(r=>localStorage.setItem('smilix-system-results',JSON.stringify(r)),report)};
 const check=(v,label)=>{if(!v)throw Error(label)};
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
}
