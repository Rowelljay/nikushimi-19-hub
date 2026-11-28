"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, ChevronLeft, ChevronRight, Gamepad2, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { detailPath } from "@/lib/catalog";
import type { CatalogApp } from "./Catalog";
import { Button, ButtonLink } from "./ui/Button";
import styles from "./HomeShowcase.module.scss";

const rotationDelay = 6000;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

const readsReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;
const serverMotionPreference = () => false;

export function AppCarousel({ apps }: { apps: CatalogApp[] }) {
  const section = useRef<HTMLElement>(null);
  const [autoplay] = useState(() => Autoplay({ delay: rotationDelay, playOnInit: false }));
  const [viewport, carousel] = useEmblaCarousel({
    loop: true,
    watchFocus: false,
    breakpoints: { [reducedMotionQuery]: { duration: 0 } },
  }, [autoplay]);
  const [selected, setSelected] = useState(0);
  const [rotation, setRotation] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, readsReducedMotion, serverMotionPreference);
  const rotationEnabled = apps.length > 1 && (rotation ?? !reducedMotion);
  const shouldRotate = rotationEnabled && visible && !hovered;

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.25), { threshold: 0.25 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!carousel) return;
    const select = () => setSelected(carousel.selectedScrollSnap());
    select();
    carousel.on("select", select).on("reInit", select);
    return () => {
      carousel.off("select", select).off("reInit", select);
    };
  }, [carousel]);

  useEffect(() => {
    if (!carousel) return;
    const syncAutoplay = () => {
      if (shouldRotate) autoplay.play(reducedMotion);
      else autoplay.stop();
    };
    syncAutoplay();
    carousel.on("reInit", syncAutoplay);
    return () => {
      carousel.off("reInit", syncAutoplay);
      autoplay.stop();
    };
  }, [autoplay, carousel, reducedMotion, shouldRotate]);

  function step(direction: "previous" | "next") {
    setRotation(false);
    if (direction === "previous") carousel?.scrollPrev(reducedMotion);
    else carousel?.scrollNext(reducedMotion);
  }

  if (apps.length < 2) return null;

  return <section ref={section} aria-labelledby="discover-apps-heading" aria-roledescription="carousel" className={styles.apps}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) setRotation(false); }}>
    <div className={styles.heading}>
      <h2 id="discover-apps-heading">Discover apps</h2>
      <div className={styles.controls} role="group" aria-label="App carousel controls">
        <Button variant="secondary" aria-label={rotationEnabled ? "Pause app carousel" : "Play app carousel"}
          title={rotationEnabled ? "Pause autoplay" : "Play autoplay"} disabled={!carousel} onClick={() => setRotation(!rotationEnabled)}>
          {rotationEnabled ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
        </Button>
        <Button variant="secondary" aria-label="Previous app" title="Previous app" disabled={!carousel} onClick={() => step("previous")}><ChevronLeft size={20} aria-hidden="true" /></Button>
        <span className={styles.position} aria-hidden="true">{selected + 1} / {apps.length}</span>
        <Button variant="secondary" aria-label="Next app" title="Next app" disabled={!carousel} onClick={() => step("next")}><ChevronRight size={20} aria-hidden="true" /></Button>
      </div>
    </div>
    <div className={styles.viewport} ref={viewport} onPointerDown={() => setRotation(false)} aria-live={shouldRotate ? "off" : "polite"}>
      <div className={styles.track}>
        {apps.map((app, index) => <div className={styles.slide} key={app.slug} role="group" aria-roledescription="slide"
          aria-label={`${index + 1} of ${apps.length}`} inert={index !== selected}>
          <article className={`panel ${styles.appCard}`}>
            <div className={styles.appIcon}>
              {app.icon ? <img src={app.icon} alt="" width={72} height={72} /> : <Gamepad2 size={29} aria-hidden="true" />}
            </div>
            <div className={styles.appCopy}>
              <h3>{app.title}</h3>
              <p>{app.summary}</p>
            </div>
            <ButtonLink variant="secondary" className={styles.appLink} href={detailPath(app)} aria-label={"View " + app.title}>
              View app <ArrowRight size={16} aria-hidden="true" />
            </ButtonLink>
          </article>
        </div>)}
      </div>
    </div>
  </section>;
}
