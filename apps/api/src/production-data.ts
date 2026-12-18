import {Appointment,ContactEnquiry,Doctor,Treatment,Gallery,Testimonial,SiteContent,ClinicSettings,SiteSettings,Admin,MediaAsset} from './models.js';
// Read-only startup gate, not a cleanup routine or proof of human content approval.
// Worker credentials need only appointment access; API checks all content/data.
export async function assertProductionDataClean(worker=false){
 const collections=worker?[Appointment.collection]:[Appointment,ContactEnquiry,Doctor,Treatment,Gallery,Testimonial,SiteContent,ClinicSettings,SiteSettings,Admin,MediaAsset].map(model=>model.collection);
 for(const collection of collections){
  if(await collection.findOne({$or:[{seedBatch:{$exists:true}},{sample:true}]},{projection:{_id:1}}))throw new Error('Production startup refused: sample or seed-owned data requires isolated review');
 }
}
