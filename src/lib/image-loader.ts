/**
 * next/image loader: every image goes through our own /api/img (sharp +
 * CDN cache) instead of Vercel's Image Optimization, whose monthly quota on
 * the free plan ran out and started answering 402 (broken photos).
 * Widths must be one of IMAGE_WIDTHS (see next.config + /api/img).
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (src.startsWith("data:") || src.startsWith("blob:") || /\.svg(\?|$)/i.test(src)) return src;
  return `/api/img?u=${encodeURIComponent(src)}&w=${width}`;
}
