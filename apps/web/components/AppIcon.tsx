"use client";
import { useState } from "react";
import {useIconLabels} from "./PublisherIconStatus";
import { Icon } from "./Icon";
import {restrictedPublisherHome} from "@/lib/bdsg-restricted-publisher-icons";

import { PLATFORM_BG as BG } from "@/lib/icon";

/** The app's own icon, or a platform-coloured placeholder (Android robot, etc.) when it has none. */
export function AppIcon({
  icon,
  name,
  platform,
  className = "ic",
  linkPublisher = false,
}: {
  icon?: string;
  name: string;
  platform?: string;
  className?: string;
  linkPublisher?: boolean;
}) {
  const [label, publisherLabel]=useIconLabels();
  const publisherHome=restrictedPublisherHome(icon);
  const [bad, setBad] = useState(false);
  const [wide, setWide] = useState(false);
  if (icon && publisherHome && linkPublisher && !bad) {
    return <a className={className + " publisher-logo-link"} href={publisherHome}
      target="_blank" rel="noopener noreferrer" aria-label={name + " — " + publisherLabel + " ↗"}
      title={publisherLabel + " ↗"} data-publisher-logo-link="true">
      {/* Explicit publisher homepage link; never crop, recolor, or overlay the mark. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />
      <span className="publisher-logo-out" aria-hidden="true">↗</span>
    </a>;
  }
  if (icon && !publisherHome && !bad) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        className={className}
        src={icon}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBad(true)}
        // banners/logo strips: fill the square and keep the left side, where the mark usually is
        onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth / i.naturalHeight > 1.5) setWide(true); }}
        style={icon === "/publisher-icons/iamlukethedev-claw3d-wordmark.png" ? {objectFit:"contain",background:"#000"} : wide ? { objectFit: "cover", objectPosition: "left center" } : undefined}
      />
    );
  }
  return (
    <span className={`${className} ph`} style={{ background: BG[platform ?? ""] ?? "linear-gradient(145deg,#8A93A3,#566174)" }} role="img" aria-label={name+" — "+label} title={label}>
      {platform && BG[platform] ? <Icon n={platform} /> : <b>{name.charAt(0).toUpperCase()}</b>}
    </span>
  );
}
