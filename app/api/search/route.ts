import { NextResponse } from "next/server";

export const runtime = "nodejs"; 

type Item = {
  id: string;
  title: string;
  brand?: string;
  price?: string;
  url: string;
  imageUrl: string;
  score: number;
};

export async function POST(req: Request) {
  const form = await req.formData();
  const topK = clampInt(Number(form.get("topK") ?? 10), 1, 50);
  const mode = String(form.get("mode") ?? "upload");


  if (mode === "link") {
    const imageUrl = String(form.get("imageUrl") ?? "").trim();
    if (!imageUrl) {
      return NextResponse.json({ error: "Missing imageUrl" }, { status: 400 });
    }

    const items = mockResults(topK);

    return NextResponse.json({
      mode,
      queryImageUrl: imageUrl,
      items
    });
  }


  const image = form.get("image");
  if (!image || typeof image === "string") {
    return NextResponse.json({ error: "Missing image file" }, { status: 400 });
  }


  const items = mockResults(topK);

  return NextResponse.json({
    mode,
    items
  });
}



function clampInt(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function mockResults(k: number): Item[] {
  const base: Omit<Item, "id">[] = [
    {
      title: "Hooded Denim Jacket — layered drawcord",
      brand: "Vintage / Hybrid",
      price: "—",
      url: "https://example.com/item/1",
      imageUrl:
        "https://images.unsplash.com/photo-1520975869018-8bf2a444a3b1?auto=format&fit=crop&w=800&q=80",
      score: 0.93
    },
    {
      title: "Oversized Denim Jacket — washed indigo",
      brand: "Denim Works",
      price: "—",
      url: "https://example.com/item/2",
      imageUrl:
        "https://images.unsplash.com/photo-1520975958221-97b7a1f0e1c7?auto=format&fit=crop&w=800&q=80",
      score: 0.89
    },
    {
      title: "Zip Hoodie — blush pink",
      brand: "Basics",
      price: "—",
      url: "https://example.com/item/3",
      imageUrl:
        "https://images.unsplash.com/photo-1520975976758-6ac1fb7b81d5?auto=format&fit=crop&w=800&q=80",
      score: 0.86
    }
  ];

  return Array.from({ length: k }, (_, i) => {
    const seed = base[i % base.length];
    return {
      id: String(i + 1),
      ...seed,
      score: Math.max(0.5, seed.score - i * 0.01)
    };
  });
}

