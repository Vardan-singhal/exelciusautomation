"use client";

import { useState, type ReactNode } from "react";

export function SubmissionDetails({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState(false);
  return <details onToggle={event => { if (event.currentTarget.open) setOpened(true); }}>
    <summary>View details</summary>
    {opened && children}
  </details>;
}

export function ImageLibrary({ onSelect, privateImages = false }: { onSelect: (url: string) => void; privateImages?: boolean }) {
  const [search, setSearch] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  async function searchImages() {
    setBusy(true);
    try {
      const response = await fetch("/admin/images?q=" + encodeURIComponent(search) + (privateImages ? "&private=1" : ""));
      if (!response.ok) throw new Error();
      const urls: string[] = await response.json();
      setImages(urls);
      setFeedback(urls.length ? "" : "No images found.");
    } catch {
      setFeedback("The image library could not be loaded.");
    } finally {
      setBusy(false);
    }
  }

  async function upload(file?: File) {
    if (!file) return;
    const body = new FormData();
    body.set("image", file);
    if (privateImages) body.set("private", "1");
    setBusy(true);
    try {
      const response = await fetch("/admin/upload", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) { setFeedback(result.error); return; }
      onSelect(result.url);
      setFeedback("Image uploaded.");
    } catch {
      setFeedback("The image could not be uploaded.");
    } finally {
      setBusy(false);
    }
  }

  return <details>
      <summary>Choose or upload an image</summary>
      <div className="admin-actions">
        <input aria-label="Search image library" placeholder="Search by file name" value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); void searchImages(); } }} />
        <button type="button" disabled={busy} onClick={searchImages}>Search library</button>
      </div>
      <div className="admin-image-picker">
        {images.map(url => <button key={url} type="button" onClick={() => { onSelect(url); setFeedback("Image selected."); }} title={url}>
          {/* The library includes pre-optimized public files and stored uploads. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={decodeURIComponent(url.split("/").at(-1) ?? "Image")} loading="lazy" />
        </button>)}
      </div>
      <label>Upload image<input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" disabled={busy} onChange={event => void upload(event.target.files?.[0])} /></label>
      {feedback && <p role="status">{feedback}</p>}
    </details>;
}

export function ImageField({ name, label, initial }: { name: string; label: string; initial: string }) {
  const [value, setValue] = useState(initial);
  return <div className="admin-field">
    <label>{label}<input name={name} value={value} onChange={event => setValue(event.target.value)} /></label>
    <ImageLibrary onSelect={setValue} />
  </div>;
}
