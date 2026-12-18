import Link from 'next/link';
import { completeTreatment, type Treatment } from '../lib';

const assets: Record<string, { image: string; alt: string }> = {
  'dental-implants': { image: 'dental-implant.webp', alt: 'Educational illustration of a dental implant with crown, abutment and titanium fixture' },
  'root-canal': { image: 'tooth-anatomy.webp', alt: 'Educational tooth cross-section showing enamel, dentin and pulp anatomy' },
  'teeth-whitening': { image: 'teeth-whitening.webp', alt: 'Illustrative dental shade comparison' },
  'braces-aligners': { image: 'dental-braces.webp', alt: 'Educational dental arch illustration with brackets and archwire' },
  'smile-makeover': { image: 'crowns-bridges.webp', alt: 'Educational illustration of crowns and a dental bridge' },
  'kids-dentistry': { image: 'pediatric-anatomy.webp', alt: 'Educational illustration of primary tooth anatomy' },
  'cosmetic-dentistry': { image: 'tooth-filling.webp', alt: 'Educational illustration of a tooth with a tooth-coloured restoration' },
  'tooth-extraction': { image: 'tooth-extraction.webp', alt: 'Educational illustration of a molar beside extraction forceps' },
  'crowns-bridges': { image: 'crowns-bridges.webp', alt: 'Educational illustration of crowns and a fixed bridge' },
  'tooth-fillings': { image: 'tooth-filling.webp', alt: 'Educational illustration of a restored tooth' },
  'dentures': { image: 'complete-denture.webp', alt: 'Educational illustration of a complete removable denture' },
  'laser-dentistry': { image: 'laser-equipment.webp', alt: 'Illustrative dental laser equipment; no clinical outcome shown' },
  'teeth-cleaning': { image: 'scaling-instruments.webp', alt: 'Educational illustration of cleaning instruments with tooth context' },
};

export default function TreatmentCards({ items,headingLevel=3 }: { items: Treatment[];headingLevel?:2|3 }) {
  const Heading=headingLevel===2?'h2':'h3';
  const visible=items.filter(item=>assets[item.slug]);
  if(!visible.length)return <div className="panel" role="status"><Heading>Treatment guides are being prepared</Heading><p>Available guides will appear here when ready. You can contact the clinic with a question.</p><Link className="text-link" href="/contact">Contact the clinic</Link></div>;
  return <div className="treatment-grid treatment-card-grid">
    {visible.map(rawItem => {
      const item=completeTreatment(rawItem);
      const asset = assets[item.slug];
      if (!asset) return null;
      return <article className="treatment-card treatment-card-rich" key={item.slug}>
        <Link href={`/treatments/${item.slug}`} className="treatment-card-image-link" aria-label={`View ${item.name} treatment`}>
          <img className="treatment-card-image" src={item.image || `/assets/models/${asset.image}`} alt={item.image ? `Illustrative image for ${item.name}` : asset.alt} loading="lazy" />
        </Link>
        <div className="treatment-card-content">
          <Heading>{item.name}</Heading><p>{item.summary}</p>
          <div className="treatment-card-actions"><Link href={`/treatments/${item.slug}`} className="text-link" aria-label={`View ${item.name} treatment`}>View Treatment <span aria-hidden="true">↗</span></Link></div>
        </div>
      </article>;
    })}
  </div>;
}
