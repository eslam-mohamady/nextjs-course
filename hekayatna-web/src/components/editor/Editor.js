"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import { baseExtensions } from "@/lib/tiptap";
import { cn } from "@/lib/utils";

function Btn({ label, onClick, active, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()} // عشان المحرر ميفقدش الـ focus
      onClick={onClick}
      className={cn(
        "rounded px-2 py-1 font-heading text-sm",
        active ? "bg-brand-700 text-white" : "hover:bg-stone-100",
      )}
    >
      {children}
    </button>
  );
}

export default function Editor({ initialContent, onChange, onError }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    extensions: [...baseExtensions, Placeholder.configure({ placeholder: "اكتب حكايتك..." })],
    content: initialContent,
    immediatelyRender: false, // بيمنع hydration mismatch (المحرر بيتبني في المتصفح بس)
    editorProps: {
      attributes: {
        dir: "rtl",
        "aria-label": "محتوى المقال",
        class: "prose prose-lg max-w-none min-h-[320px] p-4 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  // الحالة النشطة للأزرار: useEditorState بيعيد الرسم لما الـ selection يتغير بس
  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor && {
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        h2: editor.isActive("heading", { level: 2 }),
        h3: editor.isActive("heading", { level: 3 }),
        list: editor.isActive("bulletList"),
        quote: editor.isActive("blockquote"),
        code: editor.isActive("codeBlock"),
        link: editor.isActive("link"),
      },
  });

  const s = state ?? {};
  if (!editor) return <div className="h-96 animate-pulse rounded-lg bg-stone-200" />;

  function setLink() {
    const prev = editor.getAttributes("link").href ?? "https://";
    const url = window.prompt("الرابط (http أو https)", prev);
    if (url === null) return;
    if (url === "") return void editor.chain().focus().unsetLink().run();
    if (!/^https?:\/\//i.test(url)) return onError("الرابط لازم يبدأ بـ http أو https");
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  async function onPickImage(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return onError("الصورة أكبر من 2 ميجا");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return onError(json.message ?? "فشل رفع الصورة");
      editor.chain().focus().setImage({ src: json.url, alt: "" }).run();
    } catch {
      onError("فشل رفع الصورة، اتأكد من الاتصال");
    } finally {
      setUploading(false);
    }
  }

  const c = () => editor.chain().focus();
  return (
    <div className="rounded-lg border border-line bg-white">
      <div role="toolbar" aria-label="أدوات التنسيق" className="flex flex-wrap gap-1 border-b border-line p-2">
        <Btn label="عريض" active={s.bold} onClick={() => c().toggleBold().run()}>B</Btn>
        <Btn label="مائل" active={s.italic} onClick={() => c().toggleItalic().run()}>I</Btn>
        <Btn label="عنوان كبير" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>H2</Btn>
        <Btn label="عنوان صغير" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>H3</Btn>
        <Btn label="قايمة" active={s.list} onClick={() => c().toggleBulletList().run()}>• قايمة</Btn>
        <Btn label="اقتباس" active={s.quote} onClick={() => c().toggleBlockquote().run()}>❝</Btn>
        <Btn label="كود" active={s.code} onClick={() => c().toggleCodeBlock().run()}>{"</>"}</Btn>
        <Btn label="رابط" active={s.link} onClick={setLink}>رابط</Btn>
        <Btn label="صورة" active={false} onClick={() => fileRef.current?.click()}>{uploading ? "..." : "صورة"}</Btn>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onPickImage} data-testid="editor-image-input" />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
