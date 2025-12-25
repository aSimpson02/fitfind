"use client";

import { useMemo, useState } from "react";

type Item = {
  id: string;
  title: string;
  brand?: string;
  price?: string;
  url: string;
  imageUrl: string;
  score: number;
};

const TOPK_OPTIONS = [5, 10, 15, 50] as const;

export default function Page() {
  const [mode, setMode] = useState<"upload" | "link">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [topK, setTopK] = useState<(typeof TOPK_OPTIONS)[number]>(10);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);

  const previewUrl = useMemo(() => {
    if (mode === "upload" && file) return URL.createObjectURL(file);
    if (mode === "link" && imageUrl) return imageUrl.trim();
    return "";
  }, [mode, file, imageUrl]);

  const canSearch =
    (mode === "upload" && !!file) || (mode === "link" && imageUrl.trim().length > 6);

  async function onSearch() {
    if (!canSearch) return;

    setLoading(true);
    setItems([]);

    const fd = new FormData();
    fd.append("topK", String(topK));
    fd.append("mode", mode);

    if (mode === "upload") {
      if (!file) return;
      fd.append("image", file);
    } else {
      fd.append("imageUrl", imageUrl.trim());
    }

    const res = await fetch("/api/search", { method: "POST", body: fd });
    const data = await res.json();

    setItems(data.items ?? []);
    setLoading(false);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="flex flex-col gap-4">
        <div className="inline-flex items-center gap-2">
          <div className="h-9 w-9 rounded-2xl bg-denim/20 border border-denim/30 grid place-items-center shadow-soft">
            <span className="text-denim font-semibold">F</span>
          </div>
          <div>
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
              FitFind<span className="text-denim">.</span>
            </h1>
            <p className="mt-1 text-muted max-w-2xl">
              Drop an outfit image or paste a link. Get the closest matching products — ranked and shoppable.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Pill active={mode === "upload"} onClick={() => setMode("upload")}>
            Upload
          </Pill>
          <Pill active={mode === "link"} onClick={() => setMode("link")}>
            Link
          </Pill>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-muted">Results</span>
            <div className="flex gap-2">
              {TOPK_OPTIONS.map((k) => (
                <button
                  key={k}
                  onClick={() => setTopK(k)}
                  className={[
                    "px-3 py-1.5 rounded-full border text-sm transition",
                    topK === k
                      ? "border-denim bg-denim/15 text-text"
                      : "border-line bg-bg/30 text-muted hover:text-text hover:bg-bg/45"
                  ].join(" ")}
                >
                  {k}
                </button>
              ))}
            </div>
            <button
              onClick={onSearch}
              disabled={!canSearch || loading}
              className={[
                "px-4 py-2 rounded-xl2 border transition font-medium",
                !canSearch || loading
                  ? "border-line bg-bg/25 text-muted cursor-not-allowed"
                  : "border-denim bg-denim/15 hover:bg-denim/25 text-text"
              ].join(" ")}
            >
              {loading ? "Searching…" : "Find matches"}
            </button>
          </div>
        </div>
      </header>

      <section className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* LEFT: input */}
        <div className="rounded-xl2 border border-line bg-panel/55 shadow-soft p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Input</h2>
            <div className="text-xs text-muted">image → similar items</div>
          </div>

          {mode === "upload" ? (
            <label className="mt-4 block cursor-pointer rounded-xl2 border border-line bg-bg/40 p-6 hover:bg-bg/55 transition">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <div className="text-muted">
                {file ? (
                  <div className="space-y-3">
                    <div className="text-text font-medium">{file.name}</div>
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="preview"
                        className="w-full max-h-[360px] object-contain rounded-xl2 border border-line bg-bg/40"
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-text font-medium">Upload an outfit photo</div>
                    <div>Click to choose a file</div>
                  </div>
                )}
              </div>
            </label>
          ) : (
            <div className="mt-4">
              <div className="flex justify-center">
                <div className="w-full max-w-xl rounded-xl2 border border-line bg-bg/40 p-4">
                  <div className="text-xs text-muted mb-2 text-center">Paste an image URL</div>
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://…"
                    className="w-full text-center rounded-xl2 border border-line bg-bg/30 px-4 py-3 text-text placeholder:text-muted outline-none focus:border-denim/60"
                  />
                  <div className="mt-3 text-xs text-muted text-center">
                    Tip: direct image links work best (.jpg / .png)
                  </div>
                </div>
              </div>

              {previewUrl && (
                <div className="mt-4 rounded-xl2 border border-line bg-bg/40 p-3">
                  <img
                    src={previewUrl}
                    alt="preview"
                    className="w-full max-h-[360px] object-contain rounded-xl2"
                  />
                </div>
              )}
            </div>
          )}

          <div className="mt-4 text-xs text-muted">
            Next step: replace mock results with embeddings + product index.
          </div>
        </div>

        {/* RIGHT: results */}
        <div className="rounded-xl2 border border-line bg-panel/55 shadow-soft p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Matches</h2>
            <div className="text-xs text-muted">top {topK}</div>
          </div>

          {loading && <div className="mt-6 text-muted">Crunching…</div>}

          {!loading && items.length === 0 && (
            <div className="mt-6 text-muted">
              Add an image and hit <span className="text-text">Find matches</span>.
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((it) => (
              <a
                key={it.id}
                href={it.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-xl2 border border-line bg-bg/35 hover:bg-bg/55 transition overflow-hidden"
              >
                <div className="aspect-[3/4] bg-bg/60">
                  <img src={it.imageUrl} alt={it.title} className="h-full w-full object-cover" />
                </div>
                <div className="p-3">
                  <div className="text-sm font-medium line-clamp-2">{it.title}</div>
                  <div className="mt-1 flex items-center justify-between text-xs text-muted">
                    <span>{it.brand ?? "—"}</span>
                    <span>{it.price ?? ""}</span>
                  </div>
                  <div className="mt-2 text-[11px] text-muted">
                    match <span className="text-text">{Math.round(it.score * 100)}%</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-12 text-xs text-muted">
        Build legally: use feeds/APIs/affiliate catalogs + permitted crawling.
      </footer>
    </main>
  );
}

function Pill({
  active,
  onClick,
  children
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "px-3 py-1.5 rounded-full border text-sm transition",
        active ? "border-denim bg-denim/15 text-text" : "border-line bg-bg/30 text-muted hover:text-text hover:bg-bg/45"
      ].join(" ")}
    >
      {children}
    </button>
  );
}
