export default function BlogLayout({ children }) {
  return (
    <div className="flex gap-6 p-6">
      <aside className="w-48 border-s ps-4">
        <strong>أقسام المدونة</strong>
      </aside>
      <div className="flex-1">{children}</div>
    </div>
  );
}
