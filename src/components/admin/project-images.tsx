"use client";

import { useRef } from "react";
import { MAX_PROJECT_IMAGES } from "@/lib/images";
import { moveItem, OrderButtons } from "./fields";
import { ImageField } from "./image-field";

/** Every image of a project in one list. The first is the cover; an empty field for the next one follows until the list is full. */
export function ProjectImages({ images, onChange }: { images: readonly string[]; onChange: (images: string[]) => void }) {
  const list = useRef<HTMLOListElement>(null);

  function put(index: number, url: string) {
    // The focused control disappears with its image, so keep the keyboard position inside the list.
    if (list.current?.contains(document.activeElement)) list.current.focus();
    const next = [...images];
    next.splice(index, 1, ...(url ? [url] : []));
    onChange(next);
  }

  return (
    <ol ref={list} className="two" tabIndex={-1} aria-label={`Gambar proyek, ${images.length} dari ${MAX_PROJECT_IMAGES}`}>
      {[...images, ...(images.length < MAX_PROJECT_IMAGES ? [""] : [])].map((url, index) => {
        const name = `Gambar ${index + 1}`;
        return (
          <li key={url || "new"}>
            <div className="item" role="group" aria-label={name}>
              <div className="item-head">
                <b>{name}{index ? "" : " (sampul)"}</b>
                {url ? <span className="tools"><OrderButtons name={name.toLowerCase()} index={index} count={images.length} onMove={(to) => onChange(moveItem(images, index, to))} /></span> : null}
              </div>
              <ImageField label={name} value={url} onChange={(value) => put(index, value)} prompt={index ? "Taruh gambar tambahan di sini" : "Taruh gambar sampul di sini"} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
