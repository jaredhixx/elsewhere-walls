import Link from "next/link";
import WallpaperCarousel from "@/components/wallpaper-carousel";
import DownloadExperience from "@/components/download-experience";
import {
  TrackedForm,
  TrackedLink,
} from "@/components/tracked-actions";
import { freeCollection as collection } from "@/lib/collections";

export default function Home() {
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

        <section
          className="collection-intro"
          aria-labelledby="collection-title"
        >
          <div className="collection-heading">
            <p className="eyebrow">
              Collection 001 / Free wallpapers
            </p>

            <h1 id="collection-title">{collection.title}</h1>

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
          </div>

          <details className="saving-help">
            <summary>How to save on your phone</summary>

            <div className="saving-help-content">
              <p>
                <strong>iPhone</strong>
                <br />
                Download the pack, open it in Files, and tap the ZIP
                to unpack it. Open a JPG, then choose Share → Save
                Image. You can then set it as your wallpaper from
                Photos or Settings.
              </p>

              <p>
                <strong>Android</strong>
                <br />
                Download the pack and extract it in your Files app.
                Open a JPG in your gallery and choose Set as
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
                the ZIP from your Downloads folder.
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

        <footer className="site-footer">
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