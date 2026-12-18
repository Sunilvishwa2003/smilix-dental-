import DoctorDirectory from '../../components/DoctorDirectory';

export const metadata={title:'Doctors'};

export default function Doctors(){
  return <>
    <section className="page-hero doctor-directory-hero">
      <div className="eyebrow">MEET THE TEAM</div>
      <h1>Care with<br/><em>a human touch.</em></h1>
      <p>Meet the clinicians whose profiles have been approved for publication. Choose a profile to learn more or request an appointment.</p>
    </section>
    <section className="directory doctor-directory-section" aria-label="Approved doctors"><DoctorDirectory/></section>
  </>;
}
