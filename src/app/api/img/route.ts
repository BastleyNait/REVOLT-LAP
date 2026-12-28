/**
 * GET /api/img?u=<image url or /path>&w=<width>[&f=jpg]
 *
 * Our own image resizer (replaces Vercel Image Optimization, which is capped
 * on the free plan). Resizes with sharp to WebP and answers with a one-year
 * CDN cache, so each image/width is processed once. With R2 configured the
 * result is also saved in the bucket (_cache/img/...), so a new deploy (which
 * empties the CDN cache) reads it back instead of resizing again.
 *
 * Only our own files and allowed image hosts are fetched (no open proxy).
 */

import "server-only";
import { createHash } from "crypto";
import sharp from "sharp";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { type NextRequest } from "next/server";
import { isAllowedImageHost } from "@/lib/config/image-hosts";
import { getR2Client, isR2Configured, R2_BUCKET } from "@/lib/r2/client";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Keep in sync with images.deviceSizes + images.imageSizes in next.config. */
const WIDTHS = new Set([64, 96, 128, 256, 384, 640, 828, 1080, 1600, 2048]);
const QUALITY = 74;
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
/** Bump to regenerate every cached variant (e.g. after changing QUALITY). */
const VERSION = "v1";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
  "Content-Security-Policy": "script-src 'none'; frame-src 'none'; sandbox;",
  "X-Content-Type-Options": "nosniff",
};

function fail(status: number, message: string) {
  return new Response(message, { status, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" } });
}

async function readCached(key: string): Promise<Uint8Array | null> {
  if (!isR2Configured) return null;
  try {
    const res = await getR2Client().send(new GetObjectCommand({ Bucket: R2_BUCKET, Key: key }));
    return res.Body ? await res.Body.transformToByteArray() : null;
  } catch {
    return null; // not cached yet
  }
}

async function writeCached(key: string, body: Buffer, contentType: string): Promise<void> {
  if (!isR2Configured) return;
  try {
    await getR2Client().send(
      new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, Body: body, ContentType: contentType, CacheControl: CACHE_HEADERS["Cache-Control"] }),
    );
  } catch {
    // caching is best effort; the response is still served
  }
}

export async function GET(request: NextRequest) {
  const src = request.nextUrl.searchParams.get("u") ?? "";
  const width = Number(request.nextUrl.searchParams.get("w"));
  if (!src || !WIDTHS.has(width)) return fail(400, "bad request");
  // JPEG only for link previews (WhatsApp/Facebook); WebP everywhere else.
  const jpeg = request.nextUrl.searchParams.get("f") === "jpg";
  const contentType = jpeg ? "image/jpeg" : "image/webp";
  const headers = { ...CACHE_HEADERS, "Content-Type": contentType };

  const isLocal = src.startsWith("/") && !src.startsWith("//");
  if (!isLocal && !(src.startsWith("https://") && isAllowedImageHost(src))) return fail(400, "host not allowed");

  const key = `_cache/img/${VERSION}/w${width}/${createHash("sha1").update(src).digest("hex")}.${jpeg ? "jpg" : "webp"}`;
  const cached = await readCached(key);
  if (cached) return new Response(cached as BodyInit, { headers });

  const sourceUrl = isLocal ? new URL(src, request.nextUrl.origin) : new URL(src);
  let input: Buffer;
  try {
    const res = await fetch(sourceUrl, { cache: "no-store", redirect: "error" });
    if (!res.ok) return fail(res.status === 404 ? 404 : 502, "source unavailable");
    const length = Number(res.headers.get("content-length") ?? 0);
    if (length > MAX_SOURCE_BYTES) return fail(413, "source too large");
    input = Buffer.from(await res.arrayBuffer());
    if (input.length > MAX_SOURCE_BYTES) return fail(413, "source too large");
  } catch {
    return fail(502, "source unavailable");
  }

  let output: Buffer;
  try {
    const resized = sharp(input, { failOn: "none", limitInputPixels: 60_000_000 })
      .rotate() // respect EXIF orientation from phone photos
      .resize({ width, withoutEnlargement: true });
    output = await (jpeg ? resized.jpeg({ quality: 80, mozjpeg: true }) : resized.webp({ quality: QUALITY, effort: 4 })).toBuffer();
  } catch {
    return fail(415, "not an image");
  }

  await writeCached(key, output, contentType);
  return new Response(output as BodyInit, { headers });
}
