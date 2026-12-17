import "./HeroSlider.css";

export default function HeroMedia() {
  return (
    <section
      className="hero hero-video"
      aria-label="Exelcius corporate video"
    >
      <video
        id="home-hero-video"
        className="hero-background-video"
        width={1920}
        height={1080}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Exelcius corporate video"
      >
        <source src="/corporate%20video/hero%20video.mp4" type="video/mp4" />
      </video>
    </section>
  );
}
