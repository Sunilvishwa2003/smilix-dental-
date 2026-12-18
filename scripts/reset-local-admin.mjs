import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin } from '../apps/api/dist/models.js';
import { loginInput } from '../apps/api/dist/validation.js';

export async function resetLocalAdmin({database='smilix_development',email,password,apply=false}) {
  if(database!=='smilix_development'&&!/^smilix_login_reset_test_\d+$/.test(database))throw Error('Only the local development database is allowed.');
  email=email?.trim().toLowerCase();
  if(!loginInput.safeParse({email,password}).success)throw Error('Set a valid ADMIN_EMAIL and ADMIN_PASSWORD in apps/api/.env.');
  if(password.length<12)throw Error('ADMIN_PASSWORD must contain at least 12 characters. Update apps/api/.env, then retry.');
  try{
    await mongoose.connect(`mongodb://127.0.0.1:27017/${database}`,{serverSelectionTimeoutMS:5000});
    const admins=await Admin.find();
    if(admins.length!==1)throw Error('Expected exactly one local administrator. No account was changed.');
    if(apply){admins[0].email=email;admins[0].passwordHash=await bcrypt.hash(password,12);await admins[0].save();}
    return {database,mode:apply?'apply':'dry-run',adminCount:1,updated:apply,accountIdPreserved:true};
  }finally{await mongoose.disconnect()}
}

if(process.argv[1]?.endsWith('reset-local-admin.mjs')){
  dotenv.config({path:'apps/api/.env',quiet:true});
  try{
    const result=await resetLocalAdmin({email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD,apply:process.argv.includes('--apply')});
    console.log(result.updated?'Local admin updated. Sign in using ADMIN_EMAIL and ADMIN_PASSWORD from apps/api/.env.':'Local admin is ready to update. Run again with --apply to use the configured credentials.');
  }catch(error){
    const message=error instanceof Error&&/^(Only the|Set a valid|ADMIN_PASSWORD|Expected exactly)/.test(error.message)?error.message:'Local admin recovery failed. Check that local MongoDB is running; no credentials are printed.';
    console.error(message);process.exitCode=1;
  }
}
