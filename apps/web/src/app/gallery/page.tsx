import PublicDataNotice from '../../components/PublicDataNotice';
import { VideoGallery } from '../../components/ScreenshotContent';
import GalleryView from '../../components/GalleryView';
import BeforeAfterComparison from '../../components/BeforeAfterComparison';
import { getPublic } from '../../lib';
export const metadata={title:'Gallery'};
export type GalleryItem={_id:string;title:string;category:string;image:string};
export default async function Gallery(){const items=await getPublic<GalleryItem[]>('/api/gallery',[]);return <><PublicDataNotice paths={['/api/gallery', '/api/site-content']} href="/gallery"/><section className="page-hero"><div className="eyebrow">A LOOK INSIDE</div><h1>See the space.<br/><em>Feel at ease.</em></h1><p>Only approved clinic and consented patient imagery appears here.</p></section><BeforeAfterComparison/><GalleryView items={items}/><VideoGallery/></>}
