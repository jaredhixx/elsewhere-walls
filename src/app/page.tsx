import Link from "next/link";
import Image from "next/image";
import CommissionForm from "@/components/commission-form";
import { commissionConfig } from "@/lib/commission-server";
import PaidCheckout from "@/components/paid-checkout";
import PaidCarousel from "@/components/paid-carousel";
import { paidCollection } from "@/lib/paid-collection";
import { checkoutConfig } from "@/lib/paid-checkout-server";
import WallpaperCarousel from "@/components/wallpaper-carousel";
import DownloadExperience from "@/components/download-experience";
import {
  TrackedForm,
  TrackedLink,
} from "@/components/tracked-actions";
import { freeCollection as collection } from "@/lib/collections";

export default function Home() { const checkout=checkoutConfig();
  return (
    <main className="bg-background text-foreground">
      <div className="site-shell">
        <header className="site-header">
          <Link href="/" className="site-wordmark">
            Elsewhere
          </Link>

          <TrackedLink
            href="https://ko-fi.com/elsewherewalls"
            target="_blank"
            rel="noopener noreferrer"
            event="kofi_click"
            item="header"
            className="header-support"
          >
            Support the studio
            <span aria-hidden="true"> ↗</span>
          </TrackedLink>
        </header>

        <nav className="store-nav" aria-label="Wallpaper collections">
          <a href="#dark-fantasy-space">Premium</a>
          <a href="#moonlit-meadows">Free</a>
          <a href="#install-guide">Install guide</a><a href="#commissions">Custom art</a>
          <Link href="/purchase/resume">Resume download</Link>
        </nav>
        <section className="store-hero" aria-labelledby="store-title">
          <div className="store-hero-copy">
            <p className="eyebrow">Elsewhere Walls / Original collections</p>
            <h1 id="store-title">Find your<br/>elsewhere.</h1>
            <p>Illustrated worlds for the screen you carry everywhere. From peaceful moonlit landscapes to faraway cosmic horizons.</p>
            <div className="store-hero-actions">
              <a className="primary-link" href="#dark-fantasy-space">Explore premium →</a>
              <a className="store-secondary" href="#moonlit-meadows">Browse free wallpapers</a>
            </div>
          </div>
          <div className="store-hero-art" aria-label="Two Elsewhere wallpaper worlds">
            <Image src="/artwork/moonlit-meadows/moonlit-tree.webp" alt="A moonlit meadow and solitary tree" width={940} height={1672} sizes="(max-width:767px) 38vw, 230px" className="hero-art-secondary" />
            <Image src="/artwork/dark-fantasy-space/crimson-herald.webp" alt="A cloaked herald under a fiery black hole, preview" width={420} height={747} sizes="(max-width:767px) 50vw, 310px" loading="lazy" className="hero-art-primary" />
            <span className="hero-art-label">Two worlds · one screen</span>
          </div>
        </section>
        <section id="dark-fantasy-space" className="collection-intro paid-collection" aria-labelledby="paid-title">
          <div className="collection-heading paid-heading">
            <p className="eyebrow">Collection 002 / Premium wallpapers</p>
            <div className="paid-title-row"><h2 id="paid-title">{paidCollection.title}</h2></div>
            <p className="collection-description">{paidCollection.description}</p>
          </div>
          <PaidCarousel>
            <div className="paid-feature-copy">
              <p className="eyebrow">Nine original phone wallpapers</p>
              <h3>Own the collection.</h3>
              <p>High-detail, native-resolution PNGs without preview watermarks.</p>
              <p className="paid-quick-facts">9 PNGs <span aria-hidden="true">/</span> One-time $1.99 USD</p>
              <PaidCheckout enabled={!!checkout} sandbox={checkout?.mode==="sandbox"}/>
              <p className="paid-trust">No Elsewhere account. ZIP download after payment verification.</p>
            </div>
          </PaidCarousel>
          <dl className="paid-specs"><div><dt>Format</dt><dd>{paidCollection.width} x {paidCollection.height} px</dd></div><div><dt>Download</dt><dd>ZIP / 34.3 MB</dd></div><div><dt>Use</dt><dd>Personal wallpaper use only</dd></div></dl>
          <p className="collection-description paid-spec-note">The originals are not watermarked. <a className="resume-link" href="#install-guide">How to save on your phone</a></p>
        </section>

        <section
          id="moonlit-meadows" className="collection-intro free-collection"
          aria-labelledby="collection-title"
        >
          <div className="collection-heading">
            <p className="eyebrow">
              Collection 001 / Free wallpapers
            </p>

            <div className="paid-title-row"><h2 id="collection-title">{collection.title}</h2><span className="price-tag free-price">Free</span></div>

            <p className="collection-description">
              Moonlit fields. Distant hills. A quieter screen.
            </p>
          </div>

          <WallpaperCarousel />

          <div className="download-panel">
            <div className="download-copy">
              <h2>Keep a little Elsewhere.</h2>
              <p>All six wallpapers. Yours to download, free.</p>
            </div>

            <DownloadExperience />
            <a className="store-secondary free-premium-link" href="#dark-fantasy-space">Explore our premium collection</a>
          </div>

          <details id="install-guide" className="saving-help">
            <summary>How to save on your phone</summary>

            <div className="saving-help-content">
              <p>
                <strong>iPhone</strong>
                <br />
                Download the pack, open it in Files, and tap the ZIP
                to unpack it. Open an image, then choose Share → Save
                Image. You can then set it as your wallpaper from
                Photos or Settings.
              </p>

              <p>
                <strong>Android</strong>
                <br />
                Download the pack and extract it in your Files app.
                Open a PNG or JPG in your gallery and choose Set as
                wallpaper. You can also use Save JPG beneath an
                individual preview.
              </p>

              <p>
                <strong>Opening from TikTok or Instagram?</strong>
                <br />
                If the download doesn’t start, use the app’s browser
                menu to open this page in Safari or Chrome.
              </p>

              <p>
                Six original JPG files, {collection.width} ×{" "}
                {collection.height} pixels each. On desktop, extract
                the ZIP from your Downloads folder. Dark Fantasy Space includes nine original PNG files.
              </p>
            </div>
          </details>
        </section>

        <section
          className="studio-panel"
          aria-label="Stay with Elsewhere"
        >
          <div id="newsletter" className="newsletter-panel">
            <p className="eyebrow">More worlds for your screen</p>

            <h2>Get the next free collection.</h2>

            <p className="studio-copy">
              Leave your email and we’ll let you know when the next
              free wallpapers arrive. You’ll also hear about future
              paid collections.
            </p>

            <TrackedForm
              event="newsletter_submit"
              action="https://app.kit.com/forms/9990458/subscriptions"
              method="post"
              className="newsletter-form"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for wallpaper updates
              </label>

              <input
                id="newsletter-email"
                type="email"
                name="email_address"
                autoComplete="email"
                required
                placeholder="Your email address"
                className="studio-input"
              />

              <button type="submit" className="studio-button">
                Notify me
              </button>
            </TrackedForm>

            <p className="form-note">
              Optional. No email needed to download today’s pack.
            </p>
          </div>

          <div className="support-panel">
            <p className="eyebrow">Independent studio</p>

            <h2>Help make the next world.</h2>

            <p className="studio-copy">
              If you’ve found a wallpaper you love, you can support
              Elsewhere on Ko-fi.
            </p>

            <TrackedLink
              href="https://ko-fi.com/elsewherewalls"
              target="_blank"
              rel="noopener noreferrer"
              event="kofi_click"
              item="studio"
              className="support-link"
            >
              Support Elsewhere
              <span aria-hidden="true">↗</span>
            </TrackedLink>
          </div>
        </section>

        <details className="request-panel">
          <summary>Have a world in mind?</summary>

          <div className="request-content">
            <p className="studio-copy">
              Suggest a setting you’d like to see in a future
              collection.
            </p>

            <TrackedForm
              event="request_submit"
              action="https://app.kit.com/forms/9990644/subscriptions"
              method="post"
              className="request-form"
            >
              <div className="request-field">
                <label htmlFor="world-idea">Your world idea</label>

                <input
                  id="world-idea"
                  type="text"
                  name="fields[world_request]"
                  required
                  placeholder="A rainy cabin above the clouds…"
                  className="studio-input"
                />
              </div>

              <div className="request-field">
                <label htmlFor="request-email">Email address</label>

                <input
                  id="request-email"
                  type="email"
                  name="email_address"
                  autoComplete="email"
                  required
                  placeholder="Your email address"
                  className="studio-input"
                />
              </div>

              <button type="submit" className="studio-button">
                Send idea
              </button>
            </TrackedForm>
          </div>
        </details>

        <CommissionForm enabled={!!commissionConfig()}/><section id="questions" className="store-faq" aria-labelledby="faq-title">
          <p className="eyebrow">Before you download</p>
          <h2 id="faq-title">A little help.</h2>
          <details className="saving-help"><summary>What do I receive?</summary><div className="saving-help-content"><p>Free collections contain original JPG files. Premium Dark Fantasy Space includes nine original PNGs in one ZIP, without the preview watermarks. Native dimensions are listed with each collection.</p></div></details>
          <details className="saving-help"><summary>How does premium checkout work?</summary><div className="saving-help-content"><p>When enabled, Square hosts the payment page. After payment is independently verified, your download is offered in the same browser. We never handle card numbers. No subscription or customer account is required.</p></div></details>
          <details className="saving-help"><summary>I paid but did not get my download.</summary><div className="saving-help-content"><p>Open this site in the browser where you paid, then <Link className="resume-link" href="/purchase/resume">resume your download</Link>. You can recheck and download for seven days. If you lost your browser session, use the support contact on your Square receipt and include the receipt number and purchase email. Never share card details.</p></div></details>
          <details className="saving-help"><summary>Can I share or resell the files?</summary><div className="saving-help-content"><p>They are made for your personal screen. Please share the collection page, not the master files. No resale or redistribution.</p></div></details>
          <p className="collection-description">Elsewhere is an independent wallpaper studio creating illustrated digital worlds for your everyday screen.</p>
        </section>
        <footer className="site-footer"><a href="mailto:contact.hixx@gmail.com">Contact the studio</a>
          <p>© 2026 Elsewhere Walls</p>

          <a
            href="https://www.tiktok.com/@elsewherewalls"
            target="_blank"
            rel="noopener noreferrer"
          >
            Find us on TikTok <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </div>
    </main>
  );
}
