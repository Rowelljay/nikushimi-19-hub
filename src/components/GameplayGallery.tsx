"use client";

import { ChevronLeft, ChevronRight, Play, Youtube } from "lucide-react";
import { useState } from "react";
import type { ProjectVideo } from "@/lib/catalog";
import { creatorLinks } from "@/lib/site";
import { thumbnailUrl, watchUrl } from "@/lib/youtube";
import { Button, ExternalButtonLink } from "./ui/Button";
import styles from "./HomeShowcase.module.scss";

export type GameplayVideo = Pick<ProjectVideo, "id" | "title"> & { app: string };

const videosPerPage = 3;

export function GameplayGallery({ videos }: { videos: GameplayVideo[] }) {
  const [page, setPage] = useState(0);
  if (!videos.length) return null;

  const pageCount = Math.ceil(videos.length / videosPerPage);
  const activePage = Math.min(page, pageCount - 1);
  const start = activePage * videosPerPage;
  const visible = videos.slice(start, start + videosPerPage);

  return <section className={styles.gallery} aria-labelledby="gameplay-videos-heading">
    <div className={styles.heading}>
      <h2 id="gameplay-videos-heading">Gameplay videos</h2>
      <ExternalButtonLink variant="secondary" href={creatorLinks.youtube}>
        <Youtube size={18} aria-hidden="true" /> YouTube channel
      </ExternalButtonLink>
    </div>
    <div className={styles.videoGrid}>
      {visible.map((video) => <a className={`panel ${styles.videoCard}`} key={video.id} href={watchUrl(video.id)} target="_blank" rel="noopener noreferrer"
        aria-label={`Watch ${video.title} on YouTube (opens in a new tab)`}>
        <span className={styles.thumbnail}>
          <img src={thumbnailUrl(video.id)} alt="" width={320} height={180} loading="lazy" />
          <span className={styles.playIcon}><Play size={20} fill="currentColor" aria-hidden="true" /></span>
        </span>
        <span className={styles.videoCopy}>
          <span className={styles.videoApp}>{video.app}</span>
          <span className={styles.videoTitle}>{video.title}</span>
        </span>
      </a>)}
    </div>
    {pageCount > 1 && <div className={`${styles.controls} ${styles.videoPagination}`} role="group" aria-label="Gameplay video pages">
      <Button variant="secondary" aria-label="Previous videos" title="Previous videos" onClick={() => setPage((activePage + pageCount - 1) % pageCount)}><ChevronLeft size={20} aria-hidden="true" /></Button>
      <span className={styles.position} role="status">{start + 1}–{start + visible.length} of {videos.length}</span>
      <Button variant="secondary" aria-label="Next videos" title="Next videos" onClick={() => setPage((activePage + 1) % pageCount)}><ChevronRight size={20} aria-hidden="true" /></Button>
    </div>}
  </section>;
}
