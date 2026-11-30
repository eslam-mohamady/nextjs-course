"use client";

export default function Chart({ data }) {
  const max = Math.max(...data);
  return (
    <div className="flex h-24 items-end gap-1">
      {data.map((v, i) => (
        <div key={i} className="w-4 bg-brand" style={{ height: `${(v / max) * 100}%` }} />
      ))}
    </div>
  );
}
