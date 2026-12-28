"use client";

import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "url" | "email";
  rows?: number;
  placeholder?: string;
  hint?: ReactNode;
  badge?: ReactNode;
  readOnly?: boolean;
  /** Values to choose from while typing. Anything else is still allowed. */
  suggestions?: readonly string[];
};

export function Field({ label, value, onChange, type = "text", rows, placeholder, hint, badge, readOnly, suggestions }: FieldProps) {
  const listId = useId();
  const common = { className: "in", value, placeholder, readOnly, onChange: (event: { target: { value: string } }) => onChange(event.target.value) };
  return (
    <label className="f">
      <span className="lb">{label}{badge}</span>
      {rows ? <textarea {...common} rows={rows} /> : <input {...common} type={type} list={suggestions?.length ? listId : undefined} />}
      {suggestions?.length ? <datalist id={listId}>{suggestions.map((item) => <option key={item} value={item} />)}</datalist> : null}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function SaveStatus({ dirty, saving, clean = "Tersimpan" }: { dirty: boolean; saving: boolean; clean?: string }) {
  return <span role="status" className={cn("chip", dirty || saving ? "wa" : clean === "Tersimpan" && "ok")}>{saving ? "Menyimpan…" : dirty ? "Belum disimpan" : clean}</span>;
}

type ChipsProps = { label: string; items: readonly string[]; onChange: (items: string[]) => void; boxed?: boolean; isWrong?: (item: string) => boolean };

/** Short words as removable chips. Enter, a comma or leaving the field adds what was typed. */
export function Chips({ label, items, onChange, boxed, isWrong }: ChipsProps) {
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const add = () => {
    const added = text.split(",").map((item) => item.trim()).filter((item, index, all) => item && !items.includes(item) && all.indexOf(item) === index);
    if (added.length) onChange([...items, ...added]);
    setText("");
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== ",") return;
    event.preventDefault();
    add();
  };
  return (
    <div className={boxed ? "in chips" : "chips"} role="group" aria-label={label}>
      {items.map((item) => (
        <span key={item} className={cn("chip big", isWrong?.(item) && "wa")}>
          {item}
          <button type="button" className="icb" aria-label={`Hapus ${item}`} onClick={() => { onChange(items.filter((other) => other !== item)); input.current?.focus(); }}><X size={14} strokeWidth={1.8} aria-hidden="true" /></button>
        </span>
      ))}
      <input ref={input} aria-label={`Tambah ${label.toLowerCase()}, tekan Enter`} placeholder="Tambah lalu Enter" value={text} onChange={(event) => setText(event.target.value)} onKeyDown={onKeyDown} onBlur={add} />
    </div>
  );
}

type OrderButtonsProps = { name: string; index: number; count: number; onMove: (to: number) => void };

/** At either end a button is aria-disabled, not disabled, so it keeps keyboard focus when an item arrives there. */
export function OrderButtons({ name, index, count, onMove }: OrderButtonsProps) {
  const button = (label: string, Icon: typeof ArrowUp, to: number) => {
    const blocked = to < 0 || to >= count;
    return <button type="button" className="icb" aria-label={`${label} ${name}`} aria-disabled={blocked} onClick={() => { if (!blocked) onMove(to); }}><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></button>;
  };
  return <>{button("Naikkan", ArrowUp, index - 1)}{button("Turunkan", ArrowDown, index + 1)}</>;
}

export function moveItem<Item>(items: readonly Item[], from: number, to: number) {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

type ListEditorProps<Item> = {
  items: readonly Item[];
  onChange: (items: Item[]) => void;
  /** Lowercase name of one item, for example "poin". */
  noun: string;
  blank: () => Item;
  className?: string;
  children: (item: Item, set: (item: Item) => void, tools: ReactNode, index: number) => ReactNode;
};

let lastKey = 0;
const newKeys = (count: number) => Array.from({ length: count }, () => ++lastKey);

/** Add, remove and reorder any list. Keys follow the items, so focus stays with the item that moves. */
export function ListEditor<Item>({ items, onChange, noun, blank, className = "stack", children }: ListEditorProps<Item>) {
  const [keys, setKeys] = useState(() => newKeys(items.length));
  if (keys.length !== items.length) setKeys(newKeys(items.length));
  const list = useRef<HTMLOListElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<"last" | "add" | null>(null);

  useEffect(() => {
    if (focusNext.current === "last") list.current?.lastElementChild?.querySelector<HTMLElement>("input, textarea")?.focus();
    if (focusNext.current === "add") addButton.current?.focus();
    focusNext.current = null;
  });

  const update = (nextItems: Item[], nextKeys: number[]) => { setKeys(nextKeys); onChange(nextItems); };
  const remove = (index: number) => { focusNext.current = "add"; update(items.filter((_, i) => i !== index), keys.filter((_, i) => i !== index)); };
  const add = () => { focusNext.current = "last"; update([...items, blank()], [...keys, ...newKeys(1)]); };

  return (
    <>
      {items.length ? (
        <ol ref={list} className={className}>
          {items.map((item, index) => {
            const name = `${noun} ${index + 1}`;
            const tools = (
              <span className="tools">
                <OrderButtons name={name} index={index} count={items.length} onMove={(to) => update(moveItem(items, index, to), moveItem(keys, index, to))} />
                <button type="button" className="icb" aria-label={`Hapus ${name}`} onClick={() => remove(index)}><Trash2 size={17} strokeWidth={1.8} aria-hidden="true" /></button>
              </span>
            );
            return <li key={keys[index]}>{children(item, (next) => onChange(items.map((old, i) => (i === index ? next : old))), tools, index)}</li>;
          })}
        </ol>
      ) : <p className="mu sm">Belum ada isi.</p>}
      <button ref={addButton} type="button" className="btn add-row" onClick={add}><Plus size={16} strokeWidth={1.8} aria-hidden="true" />Tambah {noun}</button>
    </>
  );
}
