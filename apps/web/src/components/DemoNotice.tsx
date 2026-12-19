export default function DemoNotice(){
  if(process.env.SMILIX_DEMO_MODE!=='true'||process.env.NODE_ENV!=='development')return null;
  return <aside className="demo-notice" aria-label="Demonstration environment"><strong>LOCAL DEMONSTRATION</strong> — Fictional bookings and demo clinicians. Do not call or message sample contacts. Email is disabled. Educational content awaits clinical review; reference staff and clinic facts retain their existing publication state.</aside>;
}
