"use client";

import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => setCount((current) => current - 1)}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-xl font-extrabold text-ink"
        aria-label="Disminuir"
      >
        -
      </button>
      <span className="min-w-16 text-center font-display text-4xl font-semibold text-ink">
        {count}
      </span>
      <button
        type="button"
        onClick={() => setCount((current) => current + 1)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-xl font-extrabold text-white"
        aria-label="Aumentar"
      >
        +
      </button>
    </div>
  );
}
