"use client";

export default function Error({ error, reset }) {
  return (
    <div>
      <h2>حصلت مشكلة</h2>
      <button onClick={() => reset()}>حاول تاني</button>
    </div>
  );
}
