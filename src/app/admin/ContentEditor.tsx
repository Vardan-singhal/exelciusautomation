"use client";

import { Fragment, useId, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";
import { isValidYoutubeUrl } from "@tiptap/extension-youtube";
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, CodeXml, Eraser,
  Highlighter, ImagePlus, Italic, Link2, List, ListOrdered, Maximize2,
  Minimize2, Minus, Quote, Redo2, Strikethrough, Table2, Underline, Undo2,
  Unlink2, type LucideIcon,
} from "lucide-react";
import { safeUrl } from "@/lib/admin/forms";
import { ImageLibrary } from "./EditorFields";
import EditorSearch from "./EditorSearch";
import { editorExtensions, fonts, fontSizes, indentStep, languages, maxIndent } from "./editor-extensions";

const headingLevels = [1, 2, 3, 4, 5, 6] as const;
const alignments = [
  ["left", "Align left", AlignLeft],
  ["center", "Align center", AlignCenter],
  ["right", "Align right", AlignRight],
  ["justify", "Justify", AlignJustify],
] as const;
const backgroundColors = { Yellow: "#fff1a8", Mint: "#c5f5df", Blue: "#cfe6ff", Pink: "#ffd7ec", Gray: "#e2e8f0" };
const symbols = ["°", "±", "×", "÷", "µ", "Ω", "²", "³", "½", "©", "®", "™", "→", "₹", "€"];

type Mode = "visual" | "source" | "preview";
type Panel = "link" | "image" | "video" | "search";

function Tool({ label, pressed, disabled, run, children, icon: Icon }: {
  label: string; pressed?: boolean; disabled?: boolean; run: () => void; children?: ReactNode; icon?: LucideIcon;
}) {
  return <button type="button" title={label} aria-label={label} aria-pressed={pressed} disabled={disabled}
    className={Icon ? "admin-rich-icon" : undefined}
    onMouseDown={event => event.preventDefault()} onClick={run}>
    {Icon ? <Icon size={18} aria-hidden="true" /> : children ?? label}
  </button>;
}

function linkHref(input: string) {
  const url = input.trim();
  if (/^(?:#[^\s]+|mailto:[^\s]+|tel:\+?[0-9().-]+)$/i.test(url)) return url;
  return safeUrl(url);
}

function insertAtCursor(editor: Editor) {
  return editor.chain().focus().command(({ tr, dispatch }) => {
    if (dispatch && tr.selection instanceof NodeSelection && tr.selection.node.isAtom) {
      const after = tr.selection.to;
      if (!tr.doc.resolve(after).nodeAfter?.isTextblock) {
        tr.insert(after, editor.schema.nodes.paragraph.create());
      }
      tr.setSelection(TextSelection.create(tr.doc, after + 1));
    }
    return true;
  });
}

function colorKey(value: unknown) {
  if (typeof value !== "string") return "";
  const rgb = /^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/i.exec(value);
  return rgb
    ? "#" + rgb.slice(1).map(channel => Number(channel).toString(16).padStart(2, "0")).join("")
    : value.toLowerCase().replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/, "#$1$1$2$2$3$3");
}

export default function ContentEditor({ label, initial, name = "content", help, privateImages = false }: {
  label: string; initial: string; name?: string; help?: string; privateImages?: boolean;
}) {
  const id = useId();
  const hasCustomLayout = /<(?:article|aside|details|figure|picture|section|video)\b|<div\b(?![^>]*\bdata-(?:youtube-video|page-break)\b)/i.test(initial);
  const [html, setHtml] = useState(initial);
  const [mode, setMode] = useState<Mode>(hasCustomLayout ? "source" : "visual");
  const sourceEdited = useRef(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [linkText, setLinkText] = useState("");
  const [newTab, setNewTab] = useState(false);
  const [message, setMessage] = useState("");
  const editor = useEditor({
    extensions: editorExtensions,
    content: initial,
    immediatelyRender: false,
    editorProps: { attributes: {
      "aria-labelledby": id + "-label",
      "aria-multiline": "true",
      role: "textbox",
      class: "admin-rich-content",
    } },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });
  const toolbarState = (current: Editor) => ({
      heading: headingLevels.find(level => current.isActive("heading", { level })),
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      inlineCode: current.isActive("code"),
      subscript: current.isActive("subscript"),
      superscript: current.isActive("superscript"),
      highlight: current.isActive("highlight"),
      highlightColor: colorKey(current.getAttributes("highlight").color),
      bullet: current.isActive("bulletList"),
      ordered: current.isActive("orderedList"),
      tasks: current.isActive("taskList"),
      quote: current.isActive("blockquote"),
      code: current.isActive("codeBlock"),
      align: alignments.find(([textAlign]) => current.isActive({ textAlign }))?.[0] ?? "left",
      color: colorKey(current.getAttributes("textStyle").color),
      backgroundColor: colorKey(current.getAttributes("textStyle").backgroundColor),
      fontFamily: current.getAttributes("textStyle").fontFamily || "",
      fontSize: current.getAttributes("textStyle").fontSize || "",
      lineHeight: current.getAttributes("textStyle").lineHeight || "",
      language: current.getAttributes("textStyle").language || "",
      link: current.isActive("link"),
      image: current.isActive("image"),
      table: current.isActive("table"),
      merge: current.can().mergeCells(),
      split: current.can().splitCell(),
      undo: current.can().undo(),
      redo: current.can().redo(),
  });
  const trackedState = useEditorState({
    editor,
    selector: ({ editor: current }) => current ? toolbarState(current) : null,
  });
  const state = trackedState ?? (editor ? toolbarState(editor) : null);

  function switchMode(next: Mode) {
    if (next === "visual" && sourceEdited.current && editor) {
      editor.commands.setContent(html, { emitUpdate: false });
      sourceEdited.current = false;
    }
    setPanel(null);
    setMode(next);
  }

  function openPanel(kind: Panel) {
    if (!editor) return;
    const attributes = editor.getAttributes(kind);
    setPanel(kind);
    setUrl(kind === "link" ? attributes.href || "" : attributes.src || "");
    setAlt(kind === "image" ? attributes.alt || "" : "");
    setLinkText("");
    setNewTab(kind === "link" && attributes.target === "_blank");
    setMessage("");
  }

  function applyInsert() {
    if (!editor || !panel || panel === "search") return;
    const href = panel === "link" ? linkHref(url) : safeUrl(url.trim());
    if (!href) {
      setMessage(panel === "link" ? "Enter a valid URL, email link, or page anchor." : "Enter a valid URL.");
      return;
    }
    const chain = editor.chain().focus();
    if (panel === "video") {
      if (!isValidYoutubeUrl(href)) {
        setMessage("Enter a valid YouTube video URL.");
        return;
      }
      insertAtCursor(editor).setYoutubeVideo({ src: href }).run();
    } else if (panel === "image") {
      const attributes = { src: href, alt: alt.trim() };
      if (editor.isActive("image")) chain.updateAttributes("image", attributes).run();
      else chain.setImage(attributes).run();
    } else if (editor.state.selection.empty && !editor.isActive("link")) {
      chain.insertContent({ type: "text", text: linkText.trim() || href, marks: [{ type: "link", attrs: { href, target: newTab ? "_blank" : "_self" } }] }).run();
    } else {
      chain.extendMarkRange("link").setLink({ href, target: newTab ? "_blank" : "_self" }).run();
    }
    setPanel(null);
  }

  function changeIndent(increase: boolean) {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (editor.isActive("taskItem") || editor.isActive("listItem")) {
      const type = editor.isActive("taskItem") ? "taskItem" : "listItem";
      if (increase) chain.sinkListItem(type).run();
      else chain.liftListItem(type).run();
      return;
    }
    const type = editor.isActive("heading") ? "heading" : "paragraph";
    const current = editor.getAttributes(type).indent || 0;
    chain.updateAttributes(type, { indent: Math.min(maxIndent, Math.max(0, current + (increase ? indentStep : -indentStep))) }).run();
  }

  return <div className="admin-field admin-field-wide">
    <span id={id + "-label"} className="admin-rich-label">{label}</span>
    {help && <p className="admin-rich-help">{help}</p>}
    <div className="admin-rich-editor" data-expanded={expanded}
      onKeyDown={event => { if (event.key === "Escape" && expanded) setExpanded(false); }}>
      <div className="admin-rich-modes" aria-label="Editor view" role="group">
        {([["visual", "Visual"], ["source", "HTML source"], ["preview", "Preview"]] as const).map(([tab, name]) =>
          <Tool key={tab} label={name} pressed={mode === tab} disabled={tab === "visual" && !editor} run={() => switchMode(tab)} />,
        )}
        {mode !== "visual" && <Tool label={expanded ? "Exit full screen" : "Full screen"}
          icon={expanded ? Minimize2 : Maximize2} pressed={expanded} run={() => setExpanded(!expanded)} />}
      </div>
      {mode === "source" && hasCustomLayout && <p className="admin-rich-source-note">Use HTML source to preserve this description’s custom layout.</p>}
      {mode === "visual" && editor && state && <Fragment key="visual-tools">
        <div className="admin-rich-toolbar" aria-label="Description formatting" role="group">
          <div className="admin-rich-row" role="group" aria-label="Text formatting">
            <select aria-label="Paragraph style" value={state.heading ?? ""} onChange={event => {
              const level = headingLevels.find(item => String(item) === event.target.value);
              if (level) editor.chain().focus().setHeading({ level }).run();
              else editor.chain().focus().setParagraph().run();
            }}>
              <option value="">Paragraph</option>
              {headingLevels.map(level => <option key={level} value={level}>Heading {level} (H{level})</option>)}
            </select>
            <select aria-label="Font family" value={fonts.includes(state.fontFamily) ? state.fontFamily : ""}
              onChange={event => event.target.value ? editor.chain().focus().setFontFamily(event.target.value).run() : editor.chain().focus().unsetFontFamily().run()}>
              <option value="">Default font</option>{fonts.map(font => <option key={font}>{font}</option>)}
            </select>
            <select aria-label="Font size" value={fontSizes.some(size => size + "px" === state.fontSize) ? state.fontSize : ""}
              onChange={event => event.target.value ? editor.chain().focus().setFontSize(event.target.value).run() : editor.chain().focus().unsetFontSize().run()}>
              <option value="">Size</option>{fontSizes.map(size => <option key={size} value={size + "px"}>{size} px</option>)}
            </select>
            <Tool label="Bold" icon={Bold} pressed={state.bold} run={() => editor.chain().focus().toggleBold().run()} />
            <Tool label="Italic" icon={Italic} pressed={state.italic} run={() => editor.chain().focus().toggleItalic().run()} />
            <Tool label="Underline" icon={Underline} pressed={state.underline} run={() => editor.chain().focus().toggleUnderline().run()} />
            <Tool label="Strikethrough" icon={Strikethrough} pressed={state.strike} run={() => editor.chain().focus().toggleStrike().run()} />
            <label className="admin-rich-color">Color<input type="color" aria-label="Text color"
              value={/^#[0-9a-f]{6}$/.test(state.color) ? state.color : "#172033"}
              onChange={event => editor.commands.setColor(event.target.value)} /></label>
            <Tool label="Highlight" icon={Highlighter} pressed={state.highlight} run={() => editor.chain().focus().toggleHighlight().run()} />
            <Tool label="Clear formatting" icon={Eraser} run={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} />
            <Tool label="Undo" icon={Undo2} disabled={!state.undo} run={() => editor.chain().focus().undo().run()} />
            <Tool label="Redo" icon={Redo2} disabled={!state.redo} run={() => editor.chain().focus().redo().run()} />
            <Tool label={expanded ? "Exit full screen" : "Full screen"} icon={expanded ? Minimize2 : Maximize2}
              pressed={expanded} run={() => setExpanded(!expanded)} />
          </div>
          <div className="admin-rich-row" role="group" aria-label="Paragraph layout and insert tools">
            <Tool label="Bulleted list" icon={List} pressed={state.bullet} run={() => editor.chain().focus().toggleBulletList().run()} />
            <Tool label="Numbered list" icon={ListOrdered} pressed={state.ordered} run={() => editor.chain().focus().toggleOrderedList().run()} />
            <Tool label="Quote" icon={Quote} pressed={state.quote} run={() => editor.chain().focus().toggleBlockquote().run()} />
            <Tool label="Code block" icon={CodeXml} pressed={state.code} run={() => editor.chain().focus().toggleCodeBlock().run()} />
            {alignments.map(([value, label, Icon]) => <Tool key={value} label={label} icon={Icon}
              pressed={state.align === value} run={() => editor.chain().focus().setTextAlign(value).run()} />)}
            <Tool label={state.link ? "Edit link" : "Add link"} icon={Link2} pressed={state.link} run={() => openPanel("link")} />
            <Tool label="Remove link" icon={Unlink2} disabled={!state.link} run={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()} />
            <Tool label={state.image ? "Edit image" : "Add image"} icon={ImagePlus} run={() => openPanel("image")} />
            <Tool label="Divider" icon={Minus} run={() => insertAtCursor(editor).setHorizontalRule().run()} />
            <Tool label="Insert table" icon={Table2} disabled={state.table} run={() => insertAtCursor(editor).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
          </div>
          <details className="admin-rich-more">
            <summary>More tools</summary>
            <div className="admin-rich-row" role="group" aria-label="Additional formatting">
              <Tool label="Inline code" pressed={state.inlineCode} run={() => editor.chain().focus().toggleCode().run()}><code>&lt;/&gt;</code></Tool>
              <Tool label="Subscript" pressed={state.subscript} run={() => editor.chain().focus().unsetSuperscript().toggleSubscript().run()}>X<sub>2</sub></Tool>
              <Tool label="Superscript" pressed={state.superscript} run={() => editor.chain().focus().unsetSubscript().toggleSuperscript().run()}>X<sup>2</sup></Tool>
              <Tool label="Reset text color" disabled={!state.color} run={() => editor.chain().focus().unsetColor().run()} />
              <select aria-label="Highlight color" value={Object.values(backgroundColors).includes(state.highlightColor) ? state.highlightColor : ""}
                onChange={event => event.target.value ? editor.chain().focus().setHighlight({ color: event.target.value }).run() : editor.chain().focus().unsetHighlight().run()}>
                <option value="">Highlight color</option>{Object.entries(backgroundColors).map(([name, color]) => <option key={name} value={color}>{name}</option>)}
              </select>
              <select aria-label="Background color" value={Object.values(backgroundColors).includes(state.backgroundColor) ? state.backgroundColor : ""}
                onChange={event => event.target.value ? editor.chain().focus().setBackgroundColor(event.target.value).run() : editor.chain().focus().unsetBackgroundColor().run()}>
                <option value="">Background color</option>{Object.entries(backgroundColors).map(([name, color]) => <option key={name} value={color}>{name}</option>)}
              </select>
              <select aria-label="Line spacing" value={state.lineHeight} onChange={event => event.target.value
                ? editor.chain().focus().setLineHeight(event.target.value).run() : editor.chain().focus().unsetLineHeight().run()}>
                <option value="">Line spacing</option>{[1, 1.25, 1.5, 1.75, 2].map(value => <option key={value}>{value}</option>)}
              </select>
              <select aria-label="Text language" value={state.language} onChange={event =>
                editor.chain().focus().setMark("textStyle", { language: event.target.value || null }).removeEmptyTextStyle().run()}>
                <option value="">Text language</option>{languages.map(([code, language]) => <option key={code} value={code}>{language}</option>)}
              </select>
              <Tool label="Checklist" pressed={state.tasks} run={() => editor.chain().focus().toggleTaskList().run()} />
              <Tool label="Decrease indent" run={() => changeIndent(false)} />
              <Tool label="Increase indent" run={() => changeIndent(true)} />
              <Tool label="YouTube video" run={() => openPanel("video")} />
              <Tool label="Page break" run={() => insertAtCursor(editor).insertContent({ type: "pageBreak" }).run()} />
              <select aria-label="Insert special character" value="" onChange={event => {
                if (event.target.value) editor.chain().focus().insertContent(event.target.value).run();
              }}>
                <option value="">Special character</option>{symbols.map(symbol => <option key={symbol}>{symbol}</option>)}
              </select>
              <Tool label="Find and replace" pressed={panel === "search"} run={() => panel === "search" ? setPanel(null) : openPanel("search")} />
              <Tool label="Select all" run={() => editor.chain().focus().selectAll().run()} />
            </div>
          </details>
          {state.table && <div className="admin-rich-row" role="group" aria-label="Table editing">
            <Tool label="Add row" run={() => editor.chain().focus().addRowAfter().run()} />
            <Tool label="Add column" run={() => editor.chain().focus().addColumnAfter().run()} />
            <Tool label="Delete row" run={() => editor.chain().focus().deleteRow().run()} />
            <Tool label="Delete column" run={() => editor.chain().focus().deleteColumn().run()} />
            <Tool label="Toggle header row" run={() => editor.chain().focus().toggleHeaderRow().run()} />
            <Tool label="Merge cells" disabled={!state.merge} run={() => editor.chain().focus().mergeCells().run()} />
            <Tool label="Split cell" disabled={!state.split} run={() => editor.chain().focus().splitCell().run()} />
            <Tool label="Delete table" run={() => editor.chain().focus().deleteTable().run()} />
          </div>}
        </div>
        {panel === "search" && <EditorSearch editor={editor} onClose={() => setPanel(null)} />}
        {panel && panel !== "search" && <div className="admin-rich-insert" role="group" aria-label={panel === "link" ? "Link settings" : panel === "image" ? "Image settings" : "Video settings"}>
          <label>{panel === "link" ? "Link URL" : panel === "image" ? "Image URL" : "YouTube URL"}<input value={url} onChange={event => setUrl(event.target.value)}
            onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); applyInsert(); } }} /></label>
          {panel === "link" && <>
            {editor.state.selection.empty && !state.link && <label>Link text<input value={linkText} onChange={event => setLinkText(event.target.value)}
              onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); applyInsert(); } }} /></label>}
            <label className="admin-rich-checkbox"><input type="checkbox" checked={newTab} onChange={event => setNewTab(event.target.checked)} />Open in a new tab</label>
          </>}
          {panel === "image" && <>
            <label>Image alt text<input value={alt} onChange={event => setAlt(event.target.value)}
              onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); applyInsert(); } }} /></label>
            <ImageLibrary onSelect={setUrl} privateImages={privateImages} />
          </>}
          {message && <p role="alert">{message}</p>}
          <div className="admin-actions">
            <Tool label={panel === "link" ? "Apply link" : panel === "image" ? "Apply image" : "Insert video"} run={applyInsert} />
            <Tool label="Cancel" run={() => { setPanel(null); editor.commands.focus(); }} />
          </div>
        </div>}
      </Fragment>}
      <div key="visual-content" hidden={mode !== "visual"}>
        {editor ? <EditorContent editor={editor} /> : <p className="admin-rich-loading">Loading editor…</p>}
      </div>
      <textarea aria-label={label + " HTML source"} className="admin-rich-source" name={name}
        hidden={mode !== "source"} readOnly={mode !== "source"} rows={16} value={html} spellCheck={false}
        onChange={event => { sourceEdited.current = true; setHtml(event.target.value); }} />
      {mode === "preview" && <iframe className="admin-rich-preview" title={label + " preview"} sandbox={privateImages ? "allow-same-origin" : ""} srcDoc={html} />}
    </div>
  </div>;
}
