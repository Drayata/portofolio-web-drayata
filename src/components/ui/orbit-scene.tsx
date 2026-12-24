// Client component only so the repeated strips are not serialized a second time in the RSC payload.
"use client";

import { FolderOpen, Layers } from "lucide-react";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import "./orbit-scene.css";

export type OrbitLabel = { title: string; detail: string; kind: "project" | "skill" };
type Panel = { angle: number; arc: number; y: number; height: number; slot: "label" | "image" };

// Adapted from "Orbit Hero" by @floodesign (21st.dev): curved panels on a tilted cylinder around one subject.
const RADIUS = 339;
const MAX_STRIP = 8;
const PANELS: Panel[] = [
  { angle: -18, arc: 33.5, y: -34, height: 84, slot: "label" },
  { angle: -5, arc: 31, y: 102, height: 76, slot: "label" },
  { angle: 47, arc: 36, y: 44, height: 76, slot: "label" },
  { angle: -104, arc: 37, y: -30, height: 88, slot: "label" },
  { angle: 115, arc: 32, y: 112, height: 76, slot: "label" },
  { angle: 152, arc: 32, y: -30, height: 88, slot: "label" },
  { angle: -42, arc: 29, y: 86, height: 92, slot: "image" },
  { angle: 45, arc: 29, y: 152, height: 88, slot: "image" },
  { angle: 180, arc: 29, y: 80, height: 92, slot: "image" },
];

const rad = (degrees: number) => (degrees * Math.PI) / 180;

function CurvedPanel({ angle, arc, y, height, children }: Omit<Panel, "slot"> & { children: ReactNode }) {
  const count = Math.ceil(arc / MAX_STRIP);
  const step = arc / count;
  const width = RADIUS * rad(arc);
  const slice = width / count;
  const chord = 2 * RADIUS * Math.sin(rad(step / 2)) + 1.2;
  const depth = (RADIUS * Math.cos(rad(step / 2))).toFixed(2);
  const strip = (index: number, side: "front" | "back") => {
    const position = side === "front" ? index : count - 1 - index;
    const style: CSSProperties = {
      width: `${chord.toFixed(2)}px`,
      height,
      left: `${(-chord / 2).toFixed(2)}px`,
      top: y - height / 2,
      transform: `rotateY(${(angle - arc / 2 + step * (index + 0.5)).toFixed(2)}deg) translateZ(${depth}px)${side === "back" ? " rotateY(180deg)" : ""}`,
    };
    return (
      <div key={`${side}-${index}`} className={`orbit-strip is-${side}`} style={style}>
        <div className="orbit-panel" style={{ width: `${width.toFixed(1)}px`, height, left: `${(-position * slice - (chord - slice) / 2).toFixed(2)}px` }}>
          {side === "front" ? children : null}
        </div>
      </div>
    );
  };
  return Array.from({ length: count }, (_, index) => [strip(index, "front"), strip(index, "back")]);
}

/** Decorative: every label and image in the ring also exists as real content on the site. */
export function OrbitScene({ labels, images, figureUrl }: { labels: OrbitLabel[]; images: string[]; figureUrl?: string }) {
  const slots = { label: 0, image: 0 };
  return (
    <div className="orbit" aria-hidden="true">
      <div className="orbit-stage">
        <Image className={figureUrl ? "orbit-figure is-portrait" : "orbit-figure"} src={figureUrl || "/orbit/sphere.webp"} alt="" width={1120} height={1120} sizes="(max-width: 640px) 320px, 600px" preload />
        <div className="orbit-tilt">
          <div className="orbit-ring">
            {PANELS.map(({ slot, ...panel }) => {
              const label = slot === "label" ? labels[slots.label++] : undefined;
              const image = slot === "image" ? images[slots.image++] : undefined;
              const Icon = label?.kind === "project" ? FolderOpen : Layers;
              return (
                <CurvedPanel key={panel.angle} {...panel}>
                  {label ? <span className="orbit-label"><i className={`is-${label.kind}`}><Icon size={15} /></i><span><b>{label.title}</b><small>{label.detail}</small></span></span> : null}
                  {image ? <span className="orbit-image" style={{ backgroundImage: `url("${image}")` }} /> : null}
                </CurvedPanel>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
