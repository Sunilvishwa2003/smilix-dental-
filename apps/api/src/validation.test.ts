import assert from 'node:assert/strict';
import test from 'node:test';
import { adminAppointmentInput, appointmentInput, validSlot, testimonialPublishable, validVideoUrl } from './validation.js';

test('rejects malformed and past bookings', () => {
  assert.equal(appointmentInput.safeParse({ patientName: 'A', phone: 'x' }).success, false);
  assert.equal(appointmentInput.safeParse({ patientName: 'Valid Name', phone: '+919876543210', email: 'test@example.invalid', treatment: '0123456789abcdef01234567', date: '2030-01-01', time: '10:00' }).success, false);
  assert.equal(appointmentInput.safeParse({ patientName: 'Valid Name', phone: '+919876543210', email: 'test@example.invalid', treatment: '0123456789abcdef01234567', date: '2030-01-01', time: '10:00', privacyConsent: true }).success, true);
  assert.equal(validSlot('2020-01-01', '10:00'), false);
  assert.equal(validSlot('2030-02-30', '10:00'), false);
  assert.equal(validSlot('2030-01-01', '01:00'), false);
});

const appointment = { patientName: 'Alex Example', phone: '+919876543210', email: 'alex@example.invalid', treatment: '0123456789abcdef01234567', date: '2030-01-01', time: '10:00', privacyConsent: true };

test('requires explicit consent and validates patient contact fields', () => {
  assert.equal(appointmentInput.safeParse({ ...appointment, privacyConsent: false }).success, false);
  assert.equal(appointmentInput.safeParse({ ...appointment, email: 'not-an-email' }).success, false);
  assert.equal(appointmentInput.safeParse({ ...appointment, phone: 'javascript:alert(1)' }).success, false);
  assert.equal(appointmentInput.safeParse({ ...appointment, phone: '          ' }).success, false);
  assert.equal(appointmentInput.safeParse({ ...appointment, phone: '1---------2' }).success, false);
  assert.equal(appointmentInput.safeParse({ ...appointment, phone: '+91 98765 43210' }).success, true);
  assert.equal(appointmentInput.safeParse({ ...appointment, patientName: '<script>alert(1)</script>' }).success, true);
});

test('accepts only known optional doctor IDs and bounded messages', () => {
  assert.equal(appointmentInput.safeParse({ ...appointment, doctor: 'not-an-object-id' }).success, false);
  assert.equal(appointmentInput.safeParse({ ...appointment, message: 'x'.repeat(1001) }).success, false);
  assert.equal(appointmentInput.safeParse({ ...appointment, message: 'Please call after 2 PM' }).success, true);
});

test('admin-created bookings still require valid contact and slot fields', () => {
  const { privacyConsent: _consent, ...adminInput } = appointment;
  assert.equal(adminAppointmentInput.safeParse(adminInput).success, true);
  assert.equal(adminAppointmentInput.safeParse({ ...adminInput, date: '2030-02-30' }).success, true);
  assert.equal(validSlot('2030-02-30', '10:00'), false);
  assert.equal(validSlot('2030-01-01', '13:15'), false);
});

test('testimonials require dated private consent and editorial approval',()=>{
 const input={quote:'Synthetic educational QA quote.',attribution:'Synthetic QA',active:true,verified:true,permissionToPublish:true,withdrawn:false,provenance:'Private synthetic source',consentDate:'2026-01-01'};
 assert.equal(testimonialPublishable(input,'2026-12-17'),true);
 for(const patch of [{consentDate:''},{consentDate:'2026-02-30'},{consentDate:'2099-01-01'},{permissionToPublish:false},{verified:false},{provenance:''},{withdrawn:true}])assert.equal(testimonialPublishable({...input,...patch},'2026-12-17'),false);
});

test('video URLs require actual supported HTTPS sources',()=>{
 for(const source of ['https://example.invalid/test.mp4','https://www.youtube.com/watch?v=abcdefghijk','https://youtu.be/abcdefghijk','https://vimeo.com/12345'])assert.equal(validVideoUrl(source),true);
 for(const source of ['',undefined,'javascript:alert(1)','http://example.invalid/test.mp4','https://youtube.com/','https://youtube.com/watch?v=bad','https://user:password@example.invalid/test.mp4'])assert.equal(validVideoUrl(source),false);
});
