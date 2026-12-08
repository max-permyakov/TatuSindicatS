"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

export function PhotoLike({ slug, initial }: { slug: string; initial: number }) {
  const [value, setValue] = useState({ count: initial, liked: false });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/photo-likes?" + new URLSearchParams({ photo: slug }), { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw Error();
        setValue(await response.json() as { count: number; liked: boolean });
      }).catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoaded(true); });
    return () => controller.abort();
  }, [slug]);

  async function like() {
    setSaving(true);
    setError(false);
    try {
      const response = await fetch("/api/photo-likes", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ photo: slug }),
      });
      if (!response.ok) throw Error();
      setValue(await response.json() as { count: number; liked: boolean });
    } catch { setError(true); }
    finally { setSaving(false); }
  }

  return <div className="photo-like">
    <button className="button button-outline" type="button" onClick={like} disabled={value.liked || saving || !loaded} aria-pressed={value.liked}>
      <Heart size={17} fill={value.liked ? "currentColor" : "none"} /> Нравится · {value.count}
    </button>
    {error && <span role="status">Не удалось обновить отметки.</span>}
  </div>;
}
