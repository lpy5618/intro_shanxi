import { useState, type ReactNode } from "react";
import { ExternalLink, Play } from "lucide-react";
import type { Locale, MediaRef } from "@shanxi/shared";
import { resolveText } from "@shanxi/shared";
import { heritageVideos, formatVideoDuration, type HeritageVideo } from "../content/heritageVideos.js";
import { MediaImage } from "./MediaImage.js";

interface Props { slug: string; locale: Locale; poster?: MediaRef; mediaBaseUrl?: string }

export function SiteVideo({ slug, ...props }: Props) {
  const reference = heritageVideos[slug];
  if (!reference) return null;
  return <VideoFeature key={slug} reference={reference} {...props} />;
}

export function VideoFeature({ reference, locale, poster, mediaBaseUrl, sectionId = "site-video", kicker, note }: Omit<Props, "slug"> & { reference: HeritageVideo; sectionId?: string; kicker?: string; note?: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const english = locale === "en";
  const title = resolveText(reference.title, locale);
  const excerptQuery = `${reference.startSeconds !== undefined ? `&start=${reference.startSeconds}` : ""}${reference.endSeconds !== undefined ? `&end=${reference.endSeconds}` : ""}`;
  const youtubeUrl = `https://www.youtube.com/watch?v=${reference.youtubeId}${reference.startSeconds !== undefined ? `&t=${reference.startSeconds}s` : ""}`;
  const watchLabel = english ? `Watch on ${reference.publisher}` : `在 ${reference.publisher} 观看`;
  const language = reference.language === "en"
    ? (english ? "English-language film" : "英文影片")
    : reference.language === "gameplay"
      ? (english ? "Game footage · Audio/subtitles may vary" : "游戏画面 · 音轨与字幕依片源而异")
    : reference.language === "zh"
      ? (english ? "Chinese programme · English subtitles not confirmed" : "中文节目 · 未确认英文字幕")
      : (english ? "English-language source · Audio/subtitles may vary" : "英文发布来源 · 音轨与字幕依片源而异");
  const posterContent = <>
    {poster && <MediaImage mediaKey={poster.key} baseUrl={mediaBaseUrl} alt="" testId={`${sectionId}-poster`} />}
    <span className="site-video__play"><Play aria-hidden="true" size={28} fill="currentColor" /></span>
    <span className="site-video__action">{reference.youtubeId ? (english ? "Play video" : "播放视频") : watchLabel}{!reference.youtubeId && <ExternalLink size={15} aria-hidden="true" />}</span>
  </>;

  return <section id={sectionId} className="site-video" aria-labelledby={`${sectionId}-title`} data-testid={sectionId}>
    <div className="site-video__heading"><p className="site-detail__kicker">{kicker ?? (english ? "IN MOTION" : "影像里的古迹")}</p><h2 id={`${sectionId}-title`}>{title}</h2></div>
    <div className="site-video__layout">
      <div>
        <div className="site-video__frame">
          {playing && reference.youtubeId
            ? <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${reference.youtubeId}?autoplay=1&rel=0&cc_lang_pref=en${excerptQuery}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" data-testid={`${sectionId}-embed`} />
            : reference.youtubeId
              ? <button type="button" className="site-video__poster" onClick={() => setPlaying(true)} aria-label={`${english ? "Play" : "播放"}: ${title}`} title={english ? "Load the YouTube player" : "载入 YouTube 播放器"} data-testid={`${sectionId}-play`}>{posterContent}</button>
              : <a className="site-video__poster" href={reference.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`${watchLabel}: ${title}`} data-testid={`${sectionId}-open`}>{posterContent}</a>}
        </div>
        {poster?.credit && <p className="site-video__photo-credit">{english ? "Location photo" : "景点配图"}: <a href={poster.credit.sourceUrl} target="_blank" rel="noopener noreferrer">{poster.credit.author} · {poster.credit.license}</a></p>}
      </div>
      <div className="site-video__copy">
        <p className="site-video__metadata"><span>{reference.publisher}</span>{reference.durationSeconds && <span>{formatVideoDuration(reference.durationSeconds)}</span>}</p>
        {reference.startSeconds !== undefined && reference.endSeconds !== undefined && <p className="site-video__excerpt" data-testid={`${sectionId}-excerpt`}>{english ? "Selected excerpt" : "已定位片段"} {formatVideoDuration(reference.startSeconds)} - {formatVideoDuration(reference.endSeconds)}</p>}
        <p className="site-video__language" data-testid={`${sectionId}-language`}>{language}</p>
        <p>{resolveText(reference.introduction, locale)}</p>
        {note}
        <a className="site-video__source" href={reference.sourceUrl} target="_blank" rel="noopener noreferrer" data-testid={`${sectionId}-source`}>{english ? "Publisher's video page" : "原发布方视频页面"}<ExternalLink size={15} aria-hidden="true" /></a>
        {reference.youtubeId && <a className="site-video__source" href={youtubeUrl} target="_blank" rel="noopener noreferrer">{english ? "Watch on YouTube" : "在 YouTube 观看"}<ExternalLink size={15} aria-hidden="true" /></a>}
      </div>
    </div>
  </section>;
}
