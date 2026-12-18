import json,tomllib,yaml
from pathlib import Path
root=Path(__file__).resolve().parent.parent
r=yaml.safe_load((root/'render.yaml').read_text())
assert len(r['services'])==1
api=r['services'][0];assert api['type']=='web' and api['plan']=='free' and api['autoDeployTrigger']=='off'
assert api['startCommand']=='node apps/api/dist/index.js' and api['healthCheckPath']=='/api/health'
env={x['key']:x for x in api['envVars']};assert env['BOOKING_EMAIL_ENABLED']['value']=='false' and env['MEDIA_STORAGE_PROVIDER']['value']=='cloudinary'
assert not any(k.startswith('SMTP_') for k in env) and 'disk' not in api
assert 'seed' not in api['buildCommand'] and not api.get('initialDeployHook') and not api.get('preDeployCommand')
n=tomllib.loads((root/'netlify.toml').read_text());assert n['build']['base']=='.' and n['build']['publish']=='apps/web/.next'
assert n['build']['command']=='npm ci --include=dev && npm run build -w apps/web'
assert n['build']['ignore']=='true'
v=json.loads((root/'apps/web/vercel.json').read_text());assert v['git']['deploymentEnabled'] is False
for flags in [n['build']['environment'],v['env']]:
 assert flags['NEXT_PUBLIC_INTERNSHIP_DEMO']=='true' and flags['NEXT_PUBLIC_BOOKING_EMAIL_ENABLED']=='false'
 assert flags['NEXT_PUBLIC_SAME_ORIGIN_API']=='true' and flags['NEXT_PUBLIC_SITE_APPROVED']=='false'
 assert not any(k in flags for k in ['MONGODB_URI','JWT_SECRET','SMTP_PASSWORD','CLOUDINARY_API_SECRET'])
assert (root/'apps/api/src/notification-worker.ts').exists() and (root/'render.paid-reference.yaml').exists()
report={'status':'PASS','singleFreeApi':True,'noHostedWorkerOrSMTP':True,'durableCloudinary':True,'sameOriginFrontend':True,'emailExplicitlyUnavailable':True,'indexingDisabled':True,'automaticDeploymentLocked':True,'paidReferenceExcluded':True,'provisioned':False}
(root/'artifacts/free-config-check.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
