import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/remove-bg
 *
 * Proxies the uploaded image to the remove.bg API for fast, high-quality
 * server-side background removal. Requires REMOVE_BG_API_KEY in env.
 *
 * Body: FormData with an "image" field (File/Blob).
 * Returns: The processed PNG image as a binary response.
 */
export async function POST(req: NextRequest) {
  const apiKey = process.env.REMOVE_BG_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured" },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const imageFile = formData.get("image");

    if (!imageFile || !(imageFile instanceof Blob)) {
      return NextResponse.json(
        { error: "No image provided" },
        { status: 400 }
      );
    }

    // Forward to remove.bg API
    const rbgForm = new FormData();
    rbgForm.append("image_file", imageFile);
    rbgForm.append("size", "auto"); // full resolution

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-Api-Key": apiKey,
      },
      body: rbgForm,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("remove.bg API error:", response.status, errText);

      if (response.status === 402) {
        return NextResponse.json(
          { error: "API credits exhausted" },
          { status: 402 }
        );
      }
      if (response.status === 429) {
        return NextResponse.json(
          { error: "Rate limited, try again shortly" },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: "Background removal failed" },
        { status: 502 }
      );
    }

    const resultBuffer = await response.arrayBuffer();

    return new NextResponse(resultBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("remove-bg route error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
