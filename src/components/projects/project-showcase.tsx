"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

/** All images of a project, one at a time. The browser does the scrolling, so swiping and the keyboard work without JavaScript. */
export function ProjectShowcase({ title, images }: { title: string; images: readonly string[] }) {
  const track = useRef<HTMLUListElement>(null);
  // Where the last click is heading, so quick clicks add up while the row is still moving.
  const goal = useRef(0);
  const [current, setCurrent] = useState(0);

  const step = (list: HTMLElement) => (list.children[1] as HTMLElement).offsetLeft - (list.children[0] as HTMLElement).offsetLeft;
  function go(change: number) {
    if (!track.current) return;
    goal.current = Math.min(images.length - 1, Math.max(0, goal.current + change));
    track.current.scrollTo({ left: goal.current * step(track.current) });
  }
  function follow(list: HTMLElement) {
    const position = list.scrollLeft / step(list);
    const nearest = Math.round(position);
    setCurrent(nearest);
    if (Math.abs(position - nearest) < 0.005) goal.current = nearest;
  }

  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="container showcase-frame">
        <ul ref={track} className="showcase-track" onScroll={(event) => follow(event.currentTarget)}>
          {images.map((url, index) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer">
                <Image src={url} alt={`${title}, image ${index + 1} of ${images.length}, open full size`} fill sizes="(max-width: 1240px) 100vw, 1240px" preload={index === 0} />
              </a>
            </li>
          ))}
        </ul>
        <button type="button" aria-label="Previous image" aria-disabled={current === 0} onClick={() => go(-1)}><ChevronLeft size={20} aria-hidden="true" /></button>
        <button type="button" aria-label="Next image" aria-disabled={current === images.length - 1} onClick={() => go(1)}><ChevronRight size={20} aria-hidden="true" /></button>
      </div>
      <div className="container showcase-bar">
        <h2 id="showcase-title">Project showcase</h2>
        <p role="status"><span className="sr-only">Image </span>{current + 1} / {images.length}</p>
      </div>
    </section>
  );
}
