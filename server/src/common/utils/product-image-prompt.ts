export type ProductPromptInput = {
  name: string;
  description: string;
  category?: string[];
};

const CATEGORY_VISUAL: Record<string, string> = {
  SHOES: 'footwear shoes',
  SANDALS: 'sandals',
  FOOTWEAR: 'footwear',
};

export function slugifyProductName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

/** Prompt Inggris untuk model image-gen — selaras nama & deskripsi produk */
export function buildProductImagePrompt(product: ProductPromptInput): string {
  const cats = product.category ?? [];
  const visualType =
    cats
      .map((c) => CATEGORY_VISUAL[c.toUpperCase()] ?? c.toLowerCase())
      .join(', ') || 'footwear';

  const desc = product.description.trim().slice(0, 400);

  return [
    'Ultra-realistic professional e-commerce product photograph.',
    `Single ${visualType} only, no person, no hands.`,
    `Product name on packaging style (subtle): "${product.name}".`,
    `Exact product concept: ${desc}`,
    'Centered on seamless pure white studio background.',
    'Soft diffused studio lighting, sharp macro detail, 45-degree three-quarter angle.',
    'Indonesian factory footwear catalog quality, premium materials visible.',
    'Photorealistic, 8k detail, no watermark, no text overlay, no collage, no duplicate shoes.',
  ].join(' ');
}

export function productImageFilename(productId: number, productName: string): string {
  return `product-gen-${productId}-${slugifyProductName(productName)}.png`;
}
