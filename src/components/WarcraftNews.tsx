"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X, Youtube } from "lucide-react";
import type { ProjectVideo } from "@/lib/catalog";
import { watchUrl } from "@/lib/youtube";

const zoro = [
  { key: "1418", time: "23:38", title: "Zoro and Ikkaku vs. the Golems", caption: "My friend and I hit the Golem camp together. We’re both level 33 here." },
  { key: "1219", time: "20:19", title: "Level 29 at the portal", caption: "Zoro has all six item slots filled before heading back into the fight." },
  { key: "1338", time: "22:18", title: "The enemy team arrives", caption: "All six enemy portraits appear beside the skills. Tap one to lock onto that hero." },
];

const dota = [
  { key: "650", time: "10:50", title: "Meepo pushes the tower", caption: "Tap All to move Meepo and his clones together. Their portraits sit just above the joystick." },
  { key: "692", time: "11:32", title: "Switching between Meepos", caption: "Tap a portrait to switch units. Double-tap to bring the camera to that Meepo." },
  { key: "1120", time: "18:40", title: "Shadow Fiend faces Enchantress", caption: "Tap an enemy portrait to lock on. The preview shows their health, mana and items." },
];

const hotspot = [
  { key: "1300", time: "21:40", title: "3v3 over a mobile hotspot", caption: "Six of us on one hotspot, no internet. I caught Rock Lee just as Luffy went for Jet Gatling." },
  { key: "889", time: "14:49", title: "Back to the golem camp", caption: "I got a little time away from mid to farm the golems. Look how many of them are waiting by the entrance." },
  { key: "1165", time: "19:25", title: "Tornado at the fountain", caption: "We kept coming back to fight at the fountain. Good luck finding Saitama in that tornado 😂" },
];

const saitama = [
  { key: "388", time: "6:28", title: "Farming mid with Saitama", caption: "I let the spiders bunch up near the fountain so I can hit the whole wave with one Normal Punch." },
  { key: "630", time: "10:30", title: "Farming on the golem side", caption: "I came here to farm a few levels. Down to 363 HP and now the golems are farming me instead 😂" },
  { key: "954", time: "15:54", title: "Saitama vs. Aizen", caption: "Finally hit level 50 and got to try Serious Punch on Aizen. He fired his beam right as I threw the punch." },
];

function match(shots: typeof zoro, folder: string, videoId: string, watch: string) {
  return shots.map(shot => ({ ...shot, src: folder + shot.key + ".jpg", videoId, watch }));
}

const galleries = [
  { label: "FOCS", frames: [
    ...match(hotspot, "/art/focs-lan/", "8lG-d81YInU", "Watch the 3v3 LAN match"),
    ...match(saitama, "/art/focs-saitama/", "Ei58bqnk_84", "Watch Saitama"),
  ] },
  { label: "BVO 5.0", frames: match(zoro, "/art/bvo-zoro/", "Kg98LGKv1Xw", "Watch Zoro & Ikkaku") },
  { label: "DotA 1", frames: match(dota, "/art/v312/", "3hKe3eoEcV8", "Watch Meepo & Shadow Fiend") },
];

export function WarcraftNews({ videos }: { videos: ProjectVideo[] }) {
  const [gallery, setGallery] = useState(() =>
    galleries.find(item => item.frames.some(shot => shot.videoId === videos[0]?.id)) ?? galleries[0]
  );
  const [index, setIndex] = useState(() => Math.max(0, gallery.frames.findIndex(shot => shot.videoId === videos[0]?.id)));
  const modal = useRef<HTMLDialogElement>(null);
  const frames = gallery.frames;
  const frame = frames[index];
  const video = videos.find(item => item.id === frame.videoId);
  const step = (delta: number) => setIndex(i => (i + delta + frames.length) % frames.length);
  const controls = <div className="match-nav">
    <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)}><ChevronLeft /></button>
    <span>{index + 1} / {frames.length}</span>
    <button type="button" aria-label="Next screenshot" onClick={() => step(1)}><ChevronRight /></button>
  </div>;

  return <aside className="warcraft-news" aria-label="Warcraft III news">
    <section className="panel news-note" aria-label="Match gallery">
      <div className="gallery-title"><h2>Match gallery</h2>{controls}</div>
      <div className="match-maps" role="group" aria-label="Choose a map">
        {galleries.map(item =>
          <button type="button" key={item.label} aria-pressed={gallery === item}
            onClick={() => { if (gallery !== item) { setGallery(item); setIndex(0); } }}>
            {item.label}
          </button>)}
      </div>
      <button className="match-shot" type="button" aria-label={"Enlarge " + frame.title} onClick={() => modal.current?.showModal()}>
        <Image src={frame.src} alt={frame.title} width={1920} height={864} sizes="(max-width: 900px) 100vw, 440px" />
        <Maximize2 size={30} />
      </button>
      <div className="match-thumbs">{frames.map((shot, i) =>
        <button type="button" key={shot.src} onClick={() => setIndex(i)} aria-pressed={index === i} aria-label={shot.title}>
          <Image src={shot.src} alt="" width={240} height={108} />
        </button>)}</div>
      <div aria-live="polite" className="match-caption">
        <div className="gallery-title"><h3>{frame.title}</h3><span>{frame.time}</span></div>
        <p>{frame.caption}</p>
      </div>
      {video && <a className="match-watch" href={watchUrl(video.id)} target="_blank" rel="noopener noreferrer"><Youtube size={21}/>{frame.watch}</a>}
      <dialog ref={modal} className="match-preview" aria-label="Gameplay preview"
        onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}
        onKeyDown={e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}>
        <div>
          <button type="button" aria-label="Close preview" onClick={() => modal.current?.close()}><X /></button>
          <Image src={frame.src} alt={frame.caption} width={1920} height={864} unoptimized />
          <div className="gallery-title"><strong aria-live="polite">{frame.title}</strong>{controls}</div>
        </div>
      </dialog>
    </section>
    <section className="panel news-note">
      <div className="news-label">A note from Nikushimi19</div>
      <h2>I’m finishing what I started.</h2>
      <p>YouTube took down my channel. Honestly, I’m still angry about it. Losing all those videos and the comments you left really hurt.</p>
      <p>I think the links I shared may have played a part. I’ll be more careful about what I post. From here on, I’ll keep the videos focused on gameplay and put the updates here on the Hub.</p>
      <p>Thanks for finding your way back and for helping me test this game.</p>
      <a className="channel-line" href="https://www.youtube.com/@Nikushimi19" target="_blank" rel="noopener noreferrer"><Youtube aria-hidden="true" /> New YouTube channel <strong>Nikushimi19</strong></a>
    </section>
  </aside>;
}
