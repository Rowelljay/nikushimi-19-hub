"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X, Youtube } from "lucide-react";
import type { ProjectVideo } from "@/lib/catalog";
import { watchUrl } from "@/lib/youtube";

const frames = [
  { key: "650", time: "10:50", title: "Meepo pushes the tower", caption: "Tap All to move Meepo and his clones together. Their portraits sit just above the joystick." },
  { key: "692", time: "11:32", title: "Switching between Meepos", caption: "Tap a portrait to switch units. Double-tap to bring the camera to that Meepo." },
  { key: "1120", time: "18:40", title: "Shadow Fiend faces Enchantress", caption: "Tap an enemy portrait to lock on. The preview shows their health, mana and items." },
];

export function WarcraftNews({ video }: { video?: ProjectVideo }) {
  const [index, setIndex] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const frame = frames[index];
  const step = (delta: number) => setIndex(i => (i + delta + frames.length) % frames.length);
  const controls = <div className="match-nav">
    <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)}><ChevronLeft /></button>
    <span>{index + 1} / {frames.length}</span>
    <button type="button" aria-label="Next screenshot" onClick={() => step(1)}><ChevronRight /></button>
  </div>;

  return <aside className="warcraft-news" aria-label="Warcraft III news">
    <section className="panel news-note">
      <div className="news-label">A note from Nikushimi19</div>
      <h2>I’m finishing what I started.</h2>
      <p>YouTube took down my channel. Honestly, I’m still angry about it. Losing all those videos and the comments you left really hurt.</p>
      <p>I think the links I shared may have played a part. I’ll be more careful about what I post. From here on, I’ll keep the videos focused on gameplay and put the updates here on the Hub.</p>
      <p>Thanks for finding your way back and for helping me test this game.</p>
      <a className="channel-line" href="https://www.youtube.com/@Nikushimi19" target="_blank" rel="noopener noreferrer"><Youtube aria-hidden="true" /> New YouTube channel <strong>Nikushimi19</strong></a>
    </section>
    <section className="panel news-note">
      <div className="news-label">DotA 1 gameplay</div>
      <div className="gallery-title"><h2>Match gallery</h2>{controls}</div>
      <button className="match-shot" type="button" aria-label={"Enlarge " + frame.title} onClick={() => modal.current?.showModal()}>
        <Image src={"/art/v312/" + frame.key + ".jpg"} alt={frame.title} width={1920} height={864} sizes="(max-width: 900px) 100vw, 440px" />
        <Maximize2 size={30} />
      </button>
      <div className="match-thumbs">{frames.map((shot, i) =>
        <button type="button" key={shot.key} onClick={() => setIndex(i)} aria-pressed={index === i} aria-label={shot.title}>
          <Image src={"/art/v312/" + shot.key + ".jpg"} alt="" width={240} height={108} />
        </button>)}</div>
      <div aria-live="polite"><strong>{frame.title}</strong><p>{frame.caption}</p></div>
      <p className="help">Nikushimi19 · Mobile gameplay · {frame.time}</p>
      {video && <a className="match-watch" href={watchUrl(video.id)} target="_blank" rel="noopener noreferrer"><Youtube size={21}/>Watch Meepo &amp; Shadow Fiend</a>}
      <dialog ref={modal} className="match-preview" aria-label="Gameplay preview"
        onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}
        onKeyDown={e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}>
        <div>
          <button type="button" aria-label="Close preview" onClick={() => modal.current?.close()}><X /></button>
          <Image src={"/art/v312/" + frame.key + ".jpg"} alt={frame.caption} width={1920} height={864} unoptimized />
          <div className="gallery-title"><strong aria-live="polite">{frame.title}</strong>{controls}</div>
        </div>
      </dialog>
    </section>
  </aside>;
}
