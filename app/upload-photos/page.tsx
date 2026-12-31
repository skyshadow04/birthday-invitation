import type { Metadata } from "next";
import Link from "next/link";

const photoUploadFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSfp1ouY3_ah15jYgOHLuvHZbMCMX2UNfCcnQaoyW69eKTnNFQ/viewform?usp=publish-editor";

export const metadata: Metadata = {
  title: "Share Your Photos | The Golden Years",
  description: "Share up to 10 photos from the celebration with the family.",
};

const uploadSteps = [
  {
    title: "Open the photo form",
    description: "Tap the button below. The form works on your phone or computer.",
  },
  {
    title: "Sign in to Google",
    description: "Google asks you to sign in before you can upload files. Your photos will go to the family’s Google Drive.",
  },
  {
    title: "Choose your photos",
    description: "Tap Add file, then choose up to 10 photos from your phone’s gallery or files.",
  },
  {
    title: "Wait for the uploads",
    description: "Keep the form open while each photo finishes uploading. You can remove a photo from the form before submitting if you selected the wrong one.",
  },
  {
    title: "Submit the form",
    description: "When all your photos are listed, tap Submit and wait for the confirmation message.",
  },
];

export default function UploadPhotosPage() {
  return (
    <main className="photo-upload-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="The Golden Years celebration home">
          <span className="brand-mark">60<span>&</span>70</span>
          <span className="brand-name">The Golden Years</span>
        </Link>
        <nav className="main-nav" aria-label="Page navigation">
          <Link href="/#story">Family album</Link>
          <a className="nav-cta" href={photoUploadFormUrl} target="_blank" rel="noreferrer">
            Share photos <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <section className="upload-hero">
        <p className="eyebrow"><span aria-hidden="true">✳</span> A little help from you</p>
        <h1>Your photos make<br />our <em>memories.</em></h1>
        <p className="upload-intro">
          We’d love to see the moments you captured. Share up to 10 photos from your phone so we can remember this celebration together.
        </p>
        <a className="upload-primary-link" href={photoUploadFormUrl} target="_blank" rel="noreferrer">
          Open the photo upload form <span aria-hidden="true">↗</span>
        </a>
        <p className="upload-sign-in-note">You’ll need to sign in to a Google account to upload photos.</p>
      </section>

      <section className="upload-guide section-pad" aria-labelledby="upload-guide-heading">
        <p className="eyebrow eyebrow-dark"><span aria-hidden="true">✳</span> Quick and easy</p>
        <h2 id="upload-guide-heading">How to share<br />your <em>photos.</em></h2>
        <ol className="upload-steps">
          {uploadSteps.map((step, index) => (
            <li className="upload-step" key={step.title}>
              <span className="upload-step-number">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <a className="upload-primary-link" href={photoUploadFormUrl} target="_blank" rel="noreferrer">
          Share your photos <span aria-hidden="true">↗</span>
        </a>
      </section>

      <footer className="site-footer">
        <span className="footer-mark">60 <i>&</i> 70</span>
        <p>Made with love, for the people we love.</p>
        <Link href="/">Back to the invitation ↑</Link>
      </footer>
    </main>
  );
}
