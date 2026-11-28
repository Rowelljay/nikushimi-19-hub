"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, ChevronLeft, ChevronRight, Gamepad2 } from "lucide-react";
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
    breakpoints: { [reducedMotionQuery]: { duration: 0 } },
  }, [autoplay]);
  const [selected, setSelected] = useState(0);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [hoveredLink, setHoveredLink] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, readsReducedMotion, serverMotionPreference);
  const shouldRotate = apps.length > 1 && visible && !reducedMotion && !keyboardFocus && !hoveredLink && !dragging;

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.25), { threshold: 0.25 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!carousel) return;
    const update = () => setSelected(carousel.selectedScrollSnap());
    const startDrag = () => setDragging(true);
    const stopDrag = () => setDragging(false);
    update();
    carousel.on("select", update).on("reInit", update)
      .on("pointerDown", startDrag).on("pointerUp", stopDrag);
    return () => {
      carousel.off("select", update).off("reInit", update)
        .off("pointerDown", startDrag).off("pointerUp", stopDrag);
    };
  }, [carousel]);

  useEffect(() => {
    if (!carousel) return;
    const syncAutoplay = () => {
      if (shouldRotate) autoplay.play();
      else autoplay.stop();
    };
    syncAutoplay();
    carousel.on("reInit", syncAutoplay);
    return () => {
      carousel.off("reInit", syncAutoplay);
      autoplay.stop();
    };
  }, [autoplay, carousel, shouldRotate]);

  function selectApp(index: number) {
    carousel?.scrollTo((index + apps.length) % apps.length, reducedMotion);
    autoplay.reset();
  }

  if (apps.length < 2) return null;

  return <section ref={section} aria-labelledby="discover-apps-heading" aria-roledescription="carousel" className={styles.apps}
    onFocusCapture={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
    onKeyDownCapture={() => setKeyboardFocus(true)}
    onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}>
    <h2 id="discover-apps-heading" className={styles.appHeading}>Discover apps</h2>
    <div className={styles.viewport} ref={viewport} aria-live={shouldRotate ? "off" : "polite"}>
      <div className={styles.track}>
        {apps.map((app, index) => {
          const hasArtwork = Boolean(app.cover && app.cover !== app.icon);
          return <div className={styles.slide} key={app.slug} role="group" aria-roledescription="slide"
            aria-label={`${app.title}, ${index + 1} of ${apps.length}`} data-current={index === selected || undefined}
            inert={index !== selected}>
            <article className={`panel ${styles.appCard}`}>
              <div className={styles.appArtwork}>
                <div className={styles.appIcon}>
                  {app.icon ? <img src={app.icon} alt="" width={64} height={64} loading="lazy" draggable={false} /> : <Gamepad2 size={29} aria-hidden="true" />}
                </div>
                {hasArtwork && <img className={styles.coverImage} src={app.cover} alt="" loading="lazy" draggable={false}
                  onError={(event) => { event.currentTarget.hidden = true; }} />}
              </div>
              <div className={styles.appCopy}>
                {app.platform && <span className={styles.appPlatform}>{app.platform}</span>}
                <h3>{app.title}</h3>
                <p>{app.summary}</p>
                <ButtonLink className={styles.appLink} href={detailPath(app)} aria-label={"View " + app.title}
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
    <div className={styles.appNavigation}>
      <Button variant="secondary" className={styles.appArrow} aria-label="Previous app" disabled={!carousel} onClick={() => selectApp(selected - 1)}>
        <ChevronLeft size={20} aria-hidden="true" />
      </Button>
      <div className={styles.appDots} role="group" aria-label="Choose an app slide">
        {apps.map((app, index) => <button key={app.slug} type="button" className={styles.appDot} aria-label={`Show ${app.title}`}
          aria-current={index === selected ? "true" : undefined} disabled={!carousel} onClick={() => selectApp(index)}>
          <span aria-hidden="true" />
        </button>)}
      </div>
      <Button variant="secondary" className={styles.appArrow} aria-label="Next app" disabled={!carousel} onClick={() => selectApp(selected + 1)}>
        <ChevronRight size={20} aria-hidden="true" />
      </Button>
    </div>
  </section>;
}
