import type { Locale, MediaRef } from "@shanxi/shared";
import { resolveText } from "@shanxi/shared";
import { ExternalLink } from "lucide-react";
import { wukongSites } from "../content/wukongSites.js";
import { wukongGameVideos, wukongFootageLabels, wukongVideoFindings } from "../content/wukongGameVideos.js";
import { VideoFeature } from "./SiteVideo.js";

export function WukongVideo({ slug, locale, poster, mediaBaseUrl }: { slug: string; locale: Locale; poster?: MediaRef; mediaBaseUrl?: string }) {
  const match = wukongGameVideos[slug];
  if (!match && !wukongSites[slug]) return null;
  const english = locale === "en";
  const finding = wukongVideoFindings[slug];
  if (!match) return <section id="wukong-video" className="wukong-video-status" data-testid="wukong-video-status">
    <h2>{english ? "The game connection: what is documented" : "游戏关联：已核实到哪一步"}</h2>
    <p>{finding ? resolveText(finding.text, locale) : (english ? "A matching game-video passage has not been verified. No regional montage is substituted here." : "尚未核实对应游戏片段，不用全省总览代替。")}</p>
    <a className="site-video__source" href={finding?.source ?? wukongSites[slug].source} target="_blank" rel="noopener noreferrer">{english ? "Read the reference" : "查看关联资料"}<ExternalLink size={15} aria-hidden="true" /></a>
  </section>;
  return <VideoFeature key={slug} sectionId="wukong-video" reference={match}
    locale={locale} poster={poster} mediaBaseUrl={mediaBaseUrl}
    kicker={english ? "GAME & REALITY" : "游戏与现实"}
    note={<>
      <p className="wukong-video__type" data-testid="wukong-video-type">{resolveText(wukongFootageLabels[match.footage], locale)}</p>
      <p className="wukong-video__note" data-testid="wukong-video-context">{resolveText(match.relationship, locale)}</p>
      <a className="site-video__source" href={match.evidenceUrl} target="_blank" rel="noopener noreferrer">{english ? "Illustrated reference & evidence" : "图文对照与关联依据"}<ExternalLink size={15} aria-hidden="true" /></a>
      {match.relatedVideo && <a className="site-video__source" href={match.relatedVideo.url} target="_blank" rel="noopener noreferrer">{resolveText(match.relatedVideo.title, locale)}<ExternalLink size={15} aria-hidden="true" /></a>}
    </>} />;
}
