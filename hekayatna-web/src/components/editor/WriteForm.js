"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { savePost } from "@/actions/posts";
import Editor from "@/components/editor/Editor";
import TagInput from "@/components/editor/TagInput";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const LABELS = {
  saved: "تم الحفظ",
  saving: "جاري الحفظ...",
  dirty: "تغييرات غير محفوظة",
  error: "فشل الحفظ، هنعيد المحاولة",
};

export default function WriteForm({ initial }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [content, setContent] = useState(initial.content);
  const [cover, setCover] = useState(initial.cover);
  const [tags, setTags] = useState(initial.tags);
  const [id, setId] = useState(initial.id);
  const [status, setStatus] = useState(initial.status);
  const [saveState, setSaveState] = useState("saved");
  const [message, setMessage] = useState("");
  const [publishAt, setPublishAt] = useState("");

  const cur = useRef({});
  useEffect(() => { cur.current = { title, content, cover, tags }; }, [title, content, cover, tags]);
  const snapshotOf = (v) => JSON.stringify(v);
  const savedSnapshot = useRef(snapshotOf({ title: initial.title, content: initial.content, cover: initial.cover, tags: initial.tags }));
  const idRef = useRef(initial.id);
  const busy = useRef(false);

  // اللي بيتحفظ فعلًا. silent = الحفظ التلقائي (مفيش رسايل غير الحالة)
  async function save(nextStatus, { silent = false, at = null } = {}) {
    if (busy.current) return { ok: false };
    const snapshot = snapshotOf(cur.current);
    if (silent && snapshot === savedSnapshot.current) return { ok: true };

    busy.current = true;
    setSaveState("saving");
    setMessage("");
    let result;
    for (let attempt = 0; attempt < 3; attempt++) {
      result = await savePost({
        id: idRef.current,
        title: cur.current.title,
        content: JSON.stringify(cur.current.content),
        cover: cur.current.cover,
        tags: cur.current.tags,
        status: nextStatus,
        publishAt: at,
      }).catch(() => ({ ok: false, retry: true, errors: { title: ["انقطع الاتصال"] } }));
      if (result.ok || !result.retry) break;
      setSaveState("error");
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt)); // 1s ثم 2s ثم 4s
    }
    busy.current = false;

    if (result.ok) {
      idRef.current = result.post.id;
      setId(result.post.id);
      setStatus(result.post.status);
      savedSnapshot.current = snapshot;
      setSaveState("saved");
      window.history.replaceState(null, "", `/dashboard/write?id=${result.post.id}`);
    } else {
      setSaveState(result.retry ? "error" : "dirty");
      const first = Object.values(result.errors ?? {})[0]?.[0];
      if (first) setMessage(first);
    }
    return result;
  }

  // الحفظ التلقائي: ثانيتين بعد آخر تغيير، للمسودات بس
  useEffect(() => {
    if (status !== "draft") return;
    if (snapshotOf(cur.current) === savedSnapshot.current) return;
    setSaveState("dirty");
    const t = setTimeout(() => save("draft", { silent: true }), 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, cover, tags, status]);

  // تحذير قبل المغادرة لو فيه تغييرات متحفظتش
  useEffect(() => {
    const handler = (e) => {
      if (snapshotOf(cur.current) !== savedSnapshot.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  async function publish() {
    const r = await save("published");
    if (r.ok) router.push(`/posts/${r.post.slug}`);
  }

  async function schedule() {
    if (!publishAt) return setMessage("اختار وقت النشر");
    const r = await save("scheduled", { at: new Date(publishAt).toISOString() });
    if (r.ok) router.push("/dashboard/posts");
  }

  async function onCover(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setMessage("الغلاف أكبر من 2 ميجا");
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setMessage(json.message ?? "فشل رفع الغلاف");
    setCover(json.url);
  }

  const isPublished = status === "published";
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">{id ? "تعديل المقال" : "مقال جديد"}</h1>
        <span
          data-testid="save-status"
          role="status"
          aria-live="polite"
          className={`ms-auto text-sm ${saveState === "error" ? "text-red-600" : "text-muted"}`}
        >
          {LABELS[saveState]}
        </span>
      </div>

      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان المقال" aria-label="العنوان" maxLength={150} className="text-xl font-bold" />

      <div className="flex items-center gap-3">
        {cover && <Image src={cover} alt="غلاف المقال" width={160} height={90} className="h-[90px] w-[160px] rounded object-cover" />}
        <label className="cursor-pointer rounded-lg border border-line bg-white px-3 py-2 font-heading text-sm">
          {cover ? "غيّر الغلاف" : "أضف غلاف"}
          <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onCover} aria-label="ملف الغلاف" />
        </label>
        {cover && <button type="button" className="text-sm text-red-600" onClick={() => setCover(null)}>شيل</button>}
      </div>

      <TagInput tags={tags} onChange={setTags} />
      <Editor initialContent={initial.content} onChange={setContent} onError={setMessage} />

      {message && <p role="alert" className="text-red-600">{message}</p>}

      <div className="flex flex-wrap items-center gap-2">
        {isPublished ? (
          <Button onClick={() => save("published").then((r) => r.ok && setMessage(""))} disabled={saveState === "saving"}>حفظ التعديلات</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={() => save("draft")} disabled={saveState === "saving"}>حفظ مسودة</Button>
            <Button onClick={publish} disabled={saveState === "saving"}>نشر</Button>
            <span className="ms-4 flex items-center gap-2">
              <input type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} aria-label="وقت النشر" className="rounded-lg border border-line px-2 py-1" />
              <Button variant="ghost" onClick={schedule} disabled={saveState === "saving"}>جدولة</Button>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
