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

type BrandLine = 'niko' | 'adadas' | 'pumo';

const BRAND_VISUAL: Record<BrandLine, string> = {
  niko:
    'fictional athletic brand "Niko" style: sleek performance running aesthetic, curved dynamic swoosh-like logo emblem (original design, not Nike), bold black white and electric green accents, modern mesh upper',
  adadas:
    'fictional sportswear brand "Adadas" style: classic European sneaker look, three parallel diagonal stripes on side (original design, not Adidas), white navy and gum sole options, premium knit or suede upper',
  pumo:
    'fictional lifestyle sport brand "Pumo" style: leaping cat silhouette logo (original design, not Puma), red black and white color blocking, chunky or streamlined silhouette depending on model',
};

function detectBrandLine(name: string): BrandLine | null {
  if (/\bniko\b/i.test(name)) return 'niko';
  if (/\badadas\b/i.test(name)) return 'adadas';
  if (/\bpumo\b/i.test(name)) return 'pumo';
  return null;
}

function modelVisualHints(name: string, description: string): string {
  const text = `${name} ${description}`.toLowerCase();
  const hints: string[] = [];

  if (/sandal|slide|adilette|kawa/i.test(text)) {
    hints.push('open-toe slide sandal, single footbed strap, pool slide silhouette');
  } else if (/hiking|terrex|trail|gtx/i.test(text)) {
    hints.push('rugged outdoor hiking shoe, aggressive traction outsole, reinforced toe cap');
  } else if (/court|samba|legacy|street|retro|rs-x/i.test(text)) {
    hints.push('low-top lifestyle sneaker, streetwear catalog pose, lifestyle not performance');
  } else if (/formal|oxford/i.test(text)) {
    hints.push('formal leather dress shoe, polished finish');
  } else if (/ultraboost|nitro|zoom|velocity|revolution|runner|lari/i.test(text)) {
    hints.push('performance running shoe, visible cushioned midsole, breathable engineered mesh');
  } else if (/urban|sneaker|comfort|softride|premier/i.test(text)) {
    hints.push('casual daily sneaker, comfort-focused midsole');
  }

  return hints.join(', ');
}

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
  const brand = detectBrandLine(product.name);
  const modelHints = modelVisualHints(product.name, product.description);

  const lines = [
    'Ultra-realistic professional e-commerce product photograph.',
    `Single ${visualType} only, no person, no hands, no box.`,
    `Product model: "${product.name}".`,
    `Design brief: ${desc}`,
  ];

  if (brand) {
    lines.push(`Brand line visual identity: ${BRAND_VISUAL[brand]}.`);
    lines.push(
      'Important: fictional original brand only — unique logo shape, never copy real Nike Adidas or Puma trademarks.',
    );
  }

  if (modelHints) {
    lines.push(`Silhouette & details: ${modelHints}.`);
  }

  lines.push(
    'Unique colorway and materials clearly distinct from other models in same catalog.',
    'Centered on seamless pure white studio background.',
    'Soft diffused studio lighting, sharp macro detail, 45-degree three-quarter angle.',
    'Indonesian factory footwear catalog quality, premium materials visible.',
    'Photorealistic, 8k detail, no watermark, no text overlay, no collage, no duplicate shoes.',
  );

  return lines.join(' ');
}

/** Versi ringkas untuk API image gratis (Pollinations). */
export function buildShortProductImagePrompt(product: ProductPromptInput): string {
  const brand = detectBrandLine(product.name);
  const visualType = /sandal|slide/i.test(product.name) ? 'sandals' : 'athletic shoes';
  const hints = modelVisualHints(product.name, product.description);

  const parts = [
    `Professional product photo, white background, single ${visualType}, no person.`,
    `"${product.name}". ${hints}.`,
  ];
  if (brand) {
    parts.push(BRAND_VISUAL[brand].split(',')[0] + '.');
  }
  parts.push('Photorealistic e-commerce, unique colorway, fictional original brand logo only.');
  return parts.join(' ');
}

/** Produk lini Niko / Adadas / Pumo dari seed multi-chain */
export function isMultiChainBrandProduct(name: string): boolean {
  return detectBrandLine(name) !== null;
}

export function productImageFilename(productId: number, productName: string): string {
  return `product-gen-${productId}-${slugifyProductName(productName)}.png`;
}
