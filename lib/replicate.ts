import type { Env } from "./cf";

// Using AnimeGANv2 on Replicate as an example model — swap `version` for whichever
// anime-style model you prefer at replicate.com/explore.
const ANIME_MODEL_VERSION =
  "9f8b673c85a30d47bcb15b562e7c4a7d4b6f4bee2c1b6f6b8d1e5aebf9c1a71c"; // placeholder — replace with real version hash

export async function generateAnimeSticker(env: Env, imageUrl: string): Promise<string> {
  const createRes = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: {
      Authorization: `Token ${env.REPLICATE_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      version: ANIME_MODEL_VERSION,
      input: { image: imageUrl },
    }),
  });

  if (!createRes.ok) {
    throw new Error(`Replicate request failed: ${await createRes.text()}`);
  }

  let prediction = await createRes.json<{
    id: string;
    status: string;
    output: string | string[] | null;
    urls: { get: string };
  }>();

  // Poll until the prediction finishes (Replicate is async).
  while (prediction.status === "starting" || prediction.status === "processing") {
    await new Promise((r) => setTimeout(r, 1500));
    const pollRes = await fetch(prediction.urls.get, {
      headers: { Authorization: `Token ${env.REPLICATE_API_TOKEN}` },
    });
    prediction = await pollRes.json();
  }

  if (prediction.status !== "succeeded" || !prediction.output) {
    throw new Error(`Replicate prediction did not succeed: ${prediction.status}`);
  }

  return Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
}
