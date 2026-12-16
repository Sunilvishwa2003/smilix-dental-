import Link from 'next/link';
import type { Treatment } from '../lib';

const assets: Record<string, { image: string; alt: string }> = {
  'dental-implants': { image: 'dental-implant.webp', alt: 'Educational illustration of a dental implant with crown, abutment and titanium fixture' },
  'root-canal': { image: 'tooth-anatomy.webp', alt: 'Educational tooth cross-section showing enamel, dentin and pulp anatomy' },
  'teeth-whitening': { image: 'teeth-whitening.webp', alt: 'Illustrative dental shade comparison' },
  'braces-aligners': { image: 'dental-braces.webp', alt: 'Educational dental arch illustration with brackets and archwire' },
  'smile-makeover': { image: 'crowns-bridges.webp', alt: 'Educational illustration of crowns and a dental bridge' },
  'kids-dentistry': { image: 'pediatric-anatomy.webp', alt: 'Educational illustration of primary tooth anatomy' },
  'cosmetic-dentistry': { image: 'tooth-filling.webp', alt: 'Educational illustration of a tooth with a tooth-coloured restoration' },
  'tooth-extraction': { image: 'tooth-extraction.webp', alt: 'Educational illustration of a molar beside extraction forceps' },
};

export default function TreatmentCards({ items }: { items: Treatment[] }) {
  return <div className="treatment-grid treatment-card-grid">
    {items.map(item => {
      const asset = assets[item.slug];
      if (!asset) return null;
      return <article className="treatment-card treatment-card-rich" key={item.slug}>
        <Link href={`/treatments/${item.slug}`} className="treatment-card-image-link" aria-label={`View ${item.name} treatment`}>
          <img className="treatment-card-image" src={item.image || `/assets/models/${asset.image}`} alt={item.image ? `Illustrative image for ${item.name}` : asset.alt} loading="lazy" />
        </Link>
        <div className="treatment-card-content">
          <h3>{item.name}</h3><p>{item.summary}</p>
          <div className="treatment-card-actions"><Link href={`/treatments/${item.slug}`} className="text-link">View Treatment <span aria-hidden="true">↗</span></Link></div>
        </div>
      </article>;
    })}
  </div>;
}
