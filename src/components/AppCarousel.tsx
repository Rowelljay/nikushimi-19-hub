"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, ChevronLeft, ChevronRight, Gamepad2, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { detailPath } from "@/lib/catalog";
import type { CatalogApp } from "./Catalog";
import { Button, ButtonLink } from "./ui/Button";
import styles from "./HomeShowcase.module.scss";

const rotationDelay = 4200;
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
  const [autoplay] = useState(() => Autoplay({ delay: rotationDelay, playOnInit: false, stopOnFocusIn: false }));
  const [viewport, carousel] = useEmblaCarousel({
    align: "start",
    loop: true,
    watchFocus: false,
    inViewThreshold: 0.9,
    breakpoints: { [reducedMotionQuery]: { duration: 0 } },
  }, [autoplay]);
  const [selected, setSelected] = useState(0);
  const [inView, setInView] = useState([0]);
  const [rotation, setRotation] = useState<boolean | null>(null);
  const [hoveredLink, setHoveredLink] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, readsReducedMotion, serverMotionPreference);
  const rotationEnabled = apps.length > 1 && (rotation ?? !reducedMotion);
  const shouldRotate = rotationEnabled && visible && !hoveredLink && !dragging;

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.25), { threshold: 0.25 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!carousel) return;
    const update = () => {
      setSelected(carousel.selectedScrollSnap());
      setInView(carousel.slidesInView());
    };
    const startDrag = () => setDragging(true);
    const stopDrag = () => setDragging(false);
    update();
    carousel.on("select", update).on("slidesInView", update).on("reInit", update)
      .on("pointerDown", startDrag).on("pointerUp", stopDrag);
    return () => {
      carousel.off("select", update).off("slidesInView", update).off("reInit", update)
        .off("pointerDown", startDrag).off("pointerUp", stopDrag);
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
    if (!carousel) return;
    if (direction === "previous") {
      if (carousel.canScrollPrev()) carousel.scrollPrev(reducedMotion);
      else carousel.scrollTo(carousel.scrollSnapList().length - 1, reducedMotion);
    } else {
      if (carousel.canScrollNext()) carousel.scrollNext(reducedMotion);
      else carousel.scrollTo(0, reducedMotion);
    }
    autoplay.reset();
  }

  if (apps.length < 2) return null;

  return <section ref={section} aria-labelledby="discover-apps-heading" aria-roledescription="carousel" className={styles.apps}
    data-slide-count={apps.length}
    onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) setRotation(false); }}>
    <div className={styles.heading}>
      <h2 id="discover-apps-heading">Discover apps</h2>
      <div className={styles.controls} role="group" aria-label="App carousel controls">
        <Button variant="secondary" className={styles.rotationButton} aria-label={rotationEnabled ? "Pause app carousel" : "Play app carousel"}
          title={rotationEnabled ? "Pause autoplay" : "Play autoplay"} disabled={!carousel} onClick={() => setRotation(!rotationEnabled)}>
          {rotationEnabled ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          <span>{rotationEnabled ? "Pause" : "Play"}</span>
        </Button>
        <Button variant="secondary" aria-label="Previous app" title="Previous app" disabled={!carousel} onClick={() => step("previous")}><ChevronLeft size={20} aria-hidden="true" /></Button>
        <span className={styles.position} aria-hidden="true">{selected + 1} / {apps.length}</span>
        <Button variant="secondary" aria-label="Next app" title="Next app" disabled={!carousel} onClick={() => step("next")}><ChevronRight size={20} aria-hidden="true" /></Button>
      </div>
    </div>
    <div className={styles.viewport} ref={viewport} aria-live={shouldRotate ? "off" : "polite"}>
      <div className={styles.track}>
        {apps.map((app, index) => {
          const hasArtwork = Boolean(app.cover && app.cover !== app.icon);
          return <div className={styles.slide} key={app.slug} role="group" aria-roledescription="slide"
            aria-label={`${app.title}, ${index + 1} of ${apps.length}`} data-current={index === selected || undefined}
            inert={index !== selected && !inView.includes(index)}>
            <article className={`panel ${styles.appCard}`}>
              <div className={styles.appArtwork}>
                <div className={styles.appIcon}>
                  {app.icon ? <img src={app.icon} alt="" width={64} height={64} loading="lazy" draggable={false} /> : <Gamepad2 size={29} aria-hidden="true" />}
                </div>
                {hasArtwork && <img className={styles.coverImage} src={app.cover} alt="" loading="lazy" draggable={false}
                  onError={(event) => { event.currentTarget.hidden = true; }} />}
              </div>
              <div className={styles.appCopy}>
                <h3>{app.title}</h3>
                <p>{app.summary}</p>
              </div>
              <div className={styles.appActions}>
                <span>{app.platform}</span>
                <ButtonLink variant="secondary" className={styles.appLink} href={detailPath(app)} aria-label={"View " + app.title}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setHoveredLink(true); }}
                  onPointerLeave={() => setHoveredLink(false)}>
                  View app <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
              </div>
            </article>
          </div>;
        })}
      </div>
    </div>
  </section>;
}
