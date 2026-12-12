# MongoDB schema

| Collection | Key fields / rules |
|---|---|
| `admins` | Unique email, bcrypt password hash |
| `treatments` | Unique slug, active flag, description, benefits, process and FAQs |
| `doctors` | Profile data, sample label, approval and active flags, available weekdays |
| `appointments` | Unique reference; patient contact, treatment, optional doctor, date/time, status/history, consent boolean and consent timestamp |
| `appointmentslots` | Unique date/time model reserved for future availability management |
| `contactenquiries` | Name, email, optional phone and message |
| `testimonials` | Quote, attribution, verified/active flags |
| `galleries` | Category, image and approval flag |
| `clinicsettings` | Singleton key, business details, weekdays, slots and approval flag |
| `sitesettings` | Singleton key, local desktop/mobile hero asset paths, homepage SEO fields and independent publication approval |
| `auditlogs` | Actor, action, appointment and timestamp |

`appointments` has a unique partial `{date,time}` index for pending and confirmed requests, enforced by MongoDB during concurrent writes. It currently limits the whole clinic to one active booking per time slot. This conservative rule should be replaced with approved capacity and clinician availability rules. All primary records use timestamps except the audit log, which has an explicit event time.
