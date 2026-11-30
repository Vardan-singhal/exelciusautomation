import Image from "./SiteImage";
import { ArrowUpRight } from "lucide-react";
import { certificates } from "@/data/home-credentials.json";
import "./HomeCredentials.css";
import { CertificatePreview } from "./HomeExperience";

function CertificateCards({ items, autoSlide = false }: { items: typeof certificates; autoSlide?: boolean }) {
  const renderCards = (duplicate = false) => items.map((certificate,index) => (
    <div className="certificate-frame" key={certificate.src}><a className="home-certificate" href={certificate.href} target="_blank" rel="noopener noreferrer" aria-label={`View ${certificate.alt} (PDF, opens in a new tab)`}>
      <Image src={certificate.src} alt={duplicate ? "" : certificate.alt} width={300} height={425} sizes="(max-width:600px) 45vw, (max-width:1000px) 48vw, 23vw" />
      <span>{certificate.alt}<span>View PDF <ArrowUpRight size={16} /></span></span>
    </a>{!duplicate && <CertificatePreview index={index}/>}</div>
  ));

  if (autoSlide) {
    return (
      <div className="home-certificate-viewport" aria-label="Certificates carousel; hover to pause">
        <div className="home-certificate-track">
          {[false, true].map((duplicate) => (
            <div className="home-certificate-group" key={duplicate ? "duplicate" : "original"} aria-hidden={duplicate || undefined} inert={duplicate ? true : undefined}>
              {renderCards(duplicate)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="home-certificate-grid">
      {renderCards()}
    </div>
  );
}

export default function CertificatesSection() {
  return (
    <section className="section home-certifications" aria-labelledby="home-certifications-heading">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">COMPANY CREDENTIALS</span>
          <h3 className="section-title" id="home-certifications-heading">Our Certifications</h3>
        </div>
        <CertificateCards items={certificates} autoSlide />
      </div>
    </section>
  );
}
