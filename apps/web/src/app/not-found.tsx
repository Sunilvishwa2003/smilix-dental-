import Link from 'next/link';
export default function NotFound(){return <section className="section page-hero"><h1>Page not found</h1><p>This page may have moved or is unavailable. Choose a destination below.</p><div className="form-actions"><Link className="button" href="/">Go to Home</Link><Link className="button button-secondary" href="/treatments">Browse treatments</Link></div></section>}
