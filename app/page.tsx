import Image from "next/image";
import RsvpForm from "./rsvp-form";
import { eventDetails } from "@/lib/event-details";

const photos = {
  hero: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1400&q=85",
  family: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1000&q=85",
  detail: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=85",
};

function Sparkle() {
  return <span className="sparkle" aria-hidden="true">✳</span>;
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="The Golden Years celebration home">
          <span className="brand-mark">60<span>&</span>70</span>
          <span className="brand-name">The Golden Years</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#story">Our story</a>
          <a href="#details">The celebration</a>
          <a className="nav-cta" href="#rsvp">Kindly reply <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkle /> A family celebration <Sparkle /></div>
          <h1>A lifetime of love.<br />Two beautiful<br /><em>milestones.</em></h1>
          <p className="hero-intro">Some moments are made even more special when celebrated together. Please join us as we honor two of our favorite people.</p>
          <div className="birthday-pair" aria-label="Celebrating 60 and 70 years">
            <div className="birthday-age"><span>{eventDetails.momName}</span><strong>60</strong><small>and wonderful</small></div>
            <span className="age-divider" aria-hidden="true">&</span>
            <div className="birthday-age"><span>{eventDetails.dadName}</span><strong>70</strong><small>and thriving</small></div>
          </div>
          <a href="#details" className="text-link">Come celebrate with us <span aria-hidden="true">↓</span></a>
        </div>
        <div className="hero-visual">
          <div className="hero-photo-wrap">
            <Image className="hero-photo" src={photos.hero} alt="Sample family portrait, to be replaced with a photo of Mom and Dad" width={1400} height={1800} priority />
            <div className="photo-caption"><span className="caption-dot" /> A day for the people we love</div>
          </div>
          <div className="hero-stamp" aria-label="Sixty and seventy years young">
            <span>years</span><strong>60<br /><i>&</i> 70</strong><span>young</span>
          </div>
          <span className="hero-sparkle sparkle-one" aria-hidden="true">✳</span>
          <span className="hero-sparkle sparkle-two" aria-hidden="true">✳</span>
        </div>
        <div className="hero-bottom-note"><span>01</span> A day to remember <span className="note-line" /></div>
      </section>

      <section className="story-section section-pad" id="story">
        <div className="story-photo-frame">
          <Image src={photos.family} alt="Sample family celebrating together, replace with your family photo" width={1000} height={850} loading="lazy" />
          <div className="photo-label">Our favorite people, our favorite memories</div>
        </div>
        <div className="story-copy">
          <p className="eyebrow eyebrow-dark"><Sparkle /> The best is yet to come</p>
          <h2>All the years.<br />All the <em>memories.</em></h2>
          <p>For all the laughter, the lessons, the love, and every little thing that makes them who they are—we’re bringing everyone together for one unforgettable celebration.</p>
          <p>It wouldn’t be the same without you there.</p>
          <div className="signature">With love, <span>the family</span></div>
          <div className="story-flower" aria-hidden="true">✳</div>
        </div>
      </section>

      <section className="details-section section-pad" id="details">
        <div className="details-heading">
          <p className="eyebrow"><Sparkle /> Save the date</p>
          <h2>Let’s make a day<br /><em>of it.</em></h2>
          <p>Good food, familiar faces, and two very good reasons to celebrate.</p>
        </div>
        <div className="details-content">
          <div className="detail-list">
            <div className="detail-row">
              <span className="detail-number">01</span>
              <div><span className="detail-label">When</span><strong>{eventDetails.date}</strong><small>{eventDetails.day}</small></div>
              <span className="detail-icon" aria-hidden="true">✳</span>
            </div>
            <div className="detail-row">
              <span className="detail-number">02</span>
              <div><span className="detail-label">What time</span><strong>{eventDetails.time}</strong><small>{eventDetails.endTime}</small></div>
              <span className="detail-icon" aria-hidden="true">◷</span>
            </div>
            <div className="detail-row">
              <span className="detail-number">03</span>
              <div><span className="detail-label">Where</span><strong>{eventDetails.venue}</strong><small>{eventDetails.address}</small></div>
              <span className="detail-icon" aria-hidden="true">⌖</span>
            </div>
          </div>
          <div className="detail-photo">
            <Image src={photos.detail} alt="Sample photo of a family gathering around a table" width={900} height={1000} loading="lazy" />
            <span>Come as you are.<br />Leave with a full heart.</span>
          </div>
        </div>
        <div className="dress-note"><span aria-hidden="true">✳</span> The dress code is <strong>{eventDetails.dressCode}</strong> <span aria-hidden="true">✳</span></div>
      </section>

      <section className="rsvp-section section-pad" id="rsvp">
        <div className="rsvp-art" aria-hidden="true">
          <span className="rsvp-art-number">60<br /><i>&</i> 70</span>
          <span className="rsvp-art-ring ring-one" />
          <span className="rsvp-art-ring ring-two" />
          <span className="rsvp-art-flower">✳</span>
        </div>
        <div className="rsvp-content">
          <p className="eyebrow"><Sparkle /> We hope you can make it</p>
          <h2>Save a place<br />at the <em>table.</em></h2>
          <p className="rsvp-intro">Please let us know if you’ll be joining the celebration. We can’t wait to see you.</p>
          <p className="rsvp-privacy">Your email will only be used to confirm your RSVP and share celebration details.</p>
          <RsvpForm />
          <p className="rsvp-deadline">Kindly reply by <strong>{eventDetails.rsvpDeadline}</strong></p>
        </div>
      </section>

      <footer className="site-footer">
        <span className="footer-mark">60 <i>&</i> 70</span>
        <p>Made with love, for {eventDetails.momName} & {eventDetails.dadName}.</p>
        <a href="#home">Back to the top ↑</a>
      </footer>
    </main>
  );
}
