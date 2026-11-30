import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";

// نفس الـ extensions في المحرر (Client) وفي generateHTML (Server).
// أي عقدة مش هنا بتتشال وقت التحويل، فمفيش script أو iframe ممكن يعدّي.
const HeadingWithId = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      id: {
        default: null,
        parseHTML: (el) => el.getAttribute("id"),
        renderHTML: (attrs) => (attrs.id ? { id: attrs.id } : {}),
      },
    };
  },
});

export const baseExtensions = [
  StarterKit.configure({
    heading: false,
    underline: false,
    // StarterKit في النسخة 3 فيه Link جاهز: بنضبطه بدل ما نضيفه تاني
    link: {
      openOnClick: false,
      autolink: false,
      protocols: ["http", "https"],
      HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank" },
    },
  }),
  HeadingWithId.configure({ levels: [2, 3] }),
  Image.configure({ allowBase64: false }),
];

export const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

// عناوين المقال من الـ JSON: بتتحط لها ids ثابتة (h-0, h-1...) وتترجع كفهرس
export function withHeadingIds(doc) {
  const toc = [];
  const content = (doc?.content ?? []).map((node) => {
    if (node.type !== "heading") return node;
    const id = `h-${toc.length}`;
    const text = (node.content ?? []).map((n) => n.text ?? "").join("");
    toc.push({ id, level: node.attrs?.level ?? 2, text });
    return { ...node, attrs: { ...node.attrs, id } };
  });
  return { doc: { ...doc, content }, toc };
}

export function plainText(doc) {
  let out = "";
  (function walk(n) {
    if (n.text) out += n.text + " ";
    n.content?.forEach(walk);
  })(doc);
  return out.trim();
}
