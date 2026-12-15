import { Extension, mergeAttributes, Node } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyleKit } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Youtube from "@tiptap/extension-youtube";

export const fonts = ["Arial", "Georgia", "Verdana", "Tahoma", "Times New Roman", "Courier New"];
export const fontSizes = [12, 14, 16, 18, 20, 24, 30, 36, 48];
export const languages = [["en", "English"], ["hi", "Hindi"], ["fr", "French"], ["de", "German"], ["es", "Spanish"]];
export const indentStep = 24;
export const maxIndent = 144;

const LayoutAttributes = Extension.create({
  name: "editorLayoutAttributes",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          indent: {
            default: 0,
            parseHTML: element => {
              const value = Number.parseInt(element.style.marginLeft, 10);
              return Number.isFinite(value) && value >= 0 && value <= maxIndent && value % indentStep === 0 ? value : 0;
            },
            renderHTML: ({ indent }) => indent ? { style: "margin-left: " + indent + "px" } : {},
          },
        },
      },
      {
        types: ["textStyle"],
        attributes: {
          language: {
            default: null,
            parseHTML: element => element.getAttribute("lang"),
            renderHTML: ({ language }) => language ? { lang: language } : {},
          },
        },
      },
    ];
  },
});

const PageBreak = Node.create({
  name: "pageBreak",
  group: "block",
  atom: true,
  parseHTML() { return [{ tag: "div[data-page-break]" }]; },
  renderHTML() { return ["div", { "data-page-break": "true" }]; },
});

const EditorImage = Image.extend({
  renderHTML({ HTMLAttributes }) {
    const width = Number(HTMLAttributes.width);
    return ["img", mergeAttributes(this.options.HTMLAttributes, HTMLAttributes,
      Number.isFinite(width) && width > 0 ? { style: "width: " + Math.min(2400, width) + "px" } : {})];
  },
});

export const editorExtensions = [
  StarterKit.configure({ link: { openOnClick: false, defaultProtocol: "https" } }),
  EditorImage.configure({ resize: { enabled: true, minWidth: 32, minHeight: 24, alwaysPreserveAspectRatio: true } }),
  TableKit.configure({ table: { resizable: true } }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  TextStyleKit,
  Highlight.configure({ multicolor: true }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Subscript,
  Superscript,
  Youtube.configure({ nocookie: true, controls: true }),
  LayoutAttributes,
  PageBreak,
];
