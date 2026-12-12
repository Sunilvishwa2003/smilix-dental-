import 'dotenv/config';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { MediaAsset } from '../dist/models.js';

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, MONGODB_URI } = process.env;
const folder = process.env.CLOUDINARY_FOLDER || 'smilix-media';
if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET || !MONGODB_URI) {
  throw new Error('Set Cloudinary credentials and MONGODB_URI before reconciliation.');
}
if (!/^[A-Za-z0-9_-]{1,64}$/.test(folder)) throw new Error('CLOUDINARY_FOLDER must be a single alphanumeric folder name.');
cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });
await mongoose.connect(MONGODB_URI);
try {
  const stored = new Set(await MediaAsset.distinct('providerId', { provider: 'cloudinary', providerId: { $exists: true } }));
  const remote = [];
  let cursor;
  do {
    let query = cloudinary.search.expression(`folder:${folder}`).max_results(100);
    if (cursor) query = query.next_cursor(cursor);
    const page = await query.execute();
    remote.push(...page.resources);
    cursor = page.next_cursor;
  } while (cursor);
  const orphans = remote.filter(asset => !stored.has(asset.public_id));
  console.log(`Cloudinary assets checked: ${remote.length}`);
  console.log(`Orphan IDs: ${orphans.length}`);
  for (const asset of orphans) console.log(`${asset.resource_type}/${asset.type}/${asset.public_id}`);
  if (process.argv.includes('--delete-orphans')) {
    for (const asset of orphans) {
      await cloudinary.uploader.destroy(asset.public_id, { resource_type: asset.resource_type, type: asset.type, invalidate: true });
    }
    console.log(`Deleted orphan objects: ${orphans.length}`);
  } else {
    console.log('Dry run only. Pass --delete-orphans to delete these exact provider IDs.');
  }
} finally {
  await mongoose.disconnect();
}
