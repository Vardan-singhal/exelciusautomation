"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";

function findRanges(editor: Editor, term: string) {
  if (!term) return [];
  const expression = new RegExp(term.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&"), "giu");
  const ranges: { from: number; to: number }[] = [];
  editor.state.doc.descendants((node, position) => {
    if (!node.isTextblock) return;
    let run = "";
    let start = position + 1;
    const collect = () => {
      for (const match of run.matchAll(expression)) {
        const from = start + match.index;
        ranges.push({ from, to: from + match[0].length });
      }
      run = "";
    };
    node.forEach((child, offset) => {
      if (!child.isText) { collect(); return; }
      if (!run) start = position + 1 + offset;
      run += child.text || "";
    });
    collect();
    return false;
  });
  return ranges;
}

export default function EditorSearch({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [term, setTerm] = useState("");
  const [replacement, setReplacement] = useState("");
  const [message, setMessage] = useState("");

  function findNext() {
    const matches = findRanges(editor, term);
    if (!matches.length) { setMessage("No matches found."); return; }
    const start = editor.state.selection.to;
    const index = matches.findIndex(match => match.from >= start);
    const selected = index === -1 ? 0 : index;
    editor.chain().focus().setTextSelection(matches[selected]).scrollIntoView().run();
    setMessage("Match " + (selected + 1) + " of " + matches.length + ".");
  }

  function replaceAll() {
    const matches = findRanges(editor, term);
    if (!matches.length) { setMessage("No matches found."); return; }
    editor.chain().focus().command(({ tr, dispatch }) => {
      if (dispatch) for (const { from, to } of matches.reverse()) tr.insertText(replacement, from, to);
      return true;
    }).run();
    setMessage(matches.length + (matches.length === 1 ? " match replaced." : " matches replaced."));
  }

  return <div className="admin-rich-insert" role="group" aria-label="Find and replace">
    <label>Find text<input value={term} maxLength={300} onChange={event => { setTerm(event.target.value); setMessage(""); }}
      onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); findNext(); } }} /></label>
    <label>Replace with<input value={replacement} maxLength={1000} onChange={event => setReplacement(event.target.value)}
      onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); replaceAll(); } }} /></label>
    <div className="admin-actions">
      <button type="button" disabled={!term} onClick={findNext}>Find next</button>
      <button type="button" disabled={!term} onClick={replaceAll}>Replace all</button>
      <button type="button" onClick={onClose}>Close search</button>
    </div>
    {message && <p role="status">{message}</p>}
  </div>;
}
