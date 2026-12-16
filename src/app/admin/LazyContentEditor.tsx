"use client";

import { lazy, Suspense, useState, type ComponentProps } from "react";

const ContentEditor = lazy(() => import("./ContentEditor"));

export default function LazyContentEditor({ defer = false, ...props }: ComponentProps<typeof ContentEditor> & { defer?: boolean }) {
  const [opened, setOpened] = useState(false);
  const initialValue = <input type="hidden" name={props.name ?? "content"} value={props.initial} />;
  const editor = <Suspense fallback={<div className="admin-field admin-field-wide">
    {initialValue}
    <p className="admin-rich-loading" role="status">Loading {props.label.toLowerCase()} editor…</p>
  </div>}>
    <ContentEditor {...props} />
  </Suspense>;
  if (!defer) return editor;
  return <details className="admin-field-wide" onToggle={event => { if (event.currentTarget.open) setOpened(true); }}>
    <summary>Edit {props.label.toLowerCase()}</summary>
    {opened ? editor : initialValue}
  </details>;
}
