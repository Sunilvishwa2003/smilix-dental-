import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingMessage} from './notifications.js';
const booking={reference:'SMX-20261217-0123456789AB',email:'synthetic@example.invalid',date:'2030-01-07',time:'10:00'};
test('booking email is a safe pending receipt with reference and exact Kolkata appointment details',()=>{
 const message=bookingMessage(booking,'clinic@example.invalid');assert.match(message.subject,/SMX-20261217-0123456789AB/);assert.match(message.text,/2030-01-07 at 10:00 \(Asia\/Kolkata, UTC\+05:30\)/);assert.match(message.text,/Pending clinic confirmation/);assert.match(message.text,/not a confirmed appointment/);assert.match(message.text,/Do not create another booking/);assert.equal(message.disableFileAccess,true);assert.equal(message.disableUrlAccess,true);assert.ok(!('html'in message));
});
test('booking email rejects header injection, invalid calendar dates and invalid times',()=>{
 for(const change of [{reference:'x\r\nBcc: bad@example.invalid'},{email:'qa@example.invalid\r\nBcc: other@example.invalid'},{date:'2030-02-30'},{time:'25:00'}])assert.throws(()=>bookingMessage({...booking,...change},'clinic@example.invalid'));
 assert.throws(()=>bookingMessage(booking,'clinic@example.invalid\r\nBcc: other@example.invalid'));
});
