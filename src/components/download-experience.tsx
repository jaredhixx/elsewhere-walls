"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { readCampaign } from "@/lib/campaign";
import { freeCollection as collection } from "@/lib/collections";
import { TrackedLink } from "@/components/tracked-actions";

export default function DownloadExperience() {
  const mainActionRef = useRef<HTMLDivElement>(null);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const [downloadRequested, setDownloadRequested] = useState(false);

  useEffect(() => {
    const mainAction = mainActionRef.current;
    const freeSection = document.getElementById("moonlit-meadows");

    if (!mainAction || !freeSection || !("IntersectionObserver" in window)) {
      return;
    }

    let visible = false, actionVisible = false;
    const update = () => setShowMobileBar(visible && !actionVisible);
    const observer = new IntersectionObserver(([entry]) => {
      actionVisible = entry.isIntersecting; update();
    }, { threshold: 0, rootMargin: "0px 0px -90px 0px" });
    const sectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting; update();
    }, { threshold: 0, rootMargin: "-80px 0px -100px 0px" });
    observer.observe(mainAction);
    sectionObserver.observe(freeSection);
    return () => { observer.disconnect(); sectionObserver.disconnect(); };
  }, []);

  function requestDownload(location: "main" | "mobile_bar") {
    setDownloadRequested(true);

    try {
      const campaign=readCampaign();
      track("pack_download", {
        item: location,
        collection: collection.id,
        ...(campaign?{campaign}:{}),
      });
    } catch {
      // Analytics must never prevent the download.
    }
  }

  return (
    <>
      <div className="download-action">
        <div ref={mainActionRef}>
          <a
            href={collection.pack}
            download="elsewhere-moonlit-meadows.zip"
            onClick={() => requestDownload("main")}
            className="primary-link pack-button"
          >
            Download Free Pack
            <span aria-hidden="true">↓</span>
          </a>

          <p className="download-note">
            No account or email required · ZIP, 3.9 MB
          </p>
        </div>

        {downloadRequested && (
          <div className="download-followup" role="status">
            <p className="download-followup-title">
              Your download should start shortly.
            </p>

            <p className="download-followup-copy">
              Want the next free collection?
            </p>

            <div className="download-followup-links">
              <a
                href="#newsletter"
                onClick={() => {
                  document
                    .getElementById("newsletter-email")
                    ?.focus({ preventScroll: true });
                }}
              >
                Join the list <span aria-hidden="true">→</span>
              </a>

              <TrackedLink
                href="https://ko-fi.com/elsewherewalls"
                target="_blank"
                rel="noopener noreferrer"
                event="kofi_click"
                item="download_followup"
              >
                Support Elsewhere <span aria-hidden="true">↗</span>
              </TrackedLink>
            </div>

            <p className="download-followup-help">
              Nothing happened? Open this page in Safari or Chrome
              and try the download again.
            </p>
          </div>
        )}
      </div>

      {showMobileBar && (
        <div
          className="mobile-download-bar"
          role="region"
          aria-label="Free wallpaper pack download"
        >
          <div className="mobile-download-inner">
            <div className="mobile-download-copy">
              <span>Moonlit Meadows</span>
              <span>Six wallpapers · Free</span>
            </div>

            <a
              href={collection.pack}
              download="elsewhere-moonlit-meadows.zip"
              onClick={() => requestDownload("mobile_bar")}
              className="mobile-download-button"
            >
              Download Free Pack
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
