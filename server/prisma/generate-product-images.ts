/**
 * Generate gambar produk dari konteks (nama, deskripsi, kategori).
 * Jalankan: npm run generate:product-images
 *
 * Opsional di .env:
 *   OPENAI_API_KEY=...  → DALL-E 3 (lebih konsisten)
 * Tanpa key → Pollinations Flux (gratis, perlu internet)
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import * as http from 'http';
import {
  buildProductImagePrompt,
  productImageFilename,
} from '../src/common/utils/product-image-prompt';

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'image');
const DELAY_MS = Number(process.env.GENERATE_IMAGE_DELAY_MS ?? 4000);

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    client
      .get(url, { headers: { 'User-Agent': 'ChainTrack-ImageGen/1.0' } }, (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          file.close();
          fs.unlink(dest, () => undefined);
          downloadFile(res.headers.location, dest).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          file.close();
          fs.unlink(dest, () => undefined);
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          return;
        }
        res.pipe(file);
        file.on('finish', () => file.close(() => resolve()));
      })
      .on('error', (err) => {
        fs.unlink(dest, () => reject(err));
      });
    file.on('error', reject);
  });
}

async function generateWithPollinations(
  prompt: string,
  dest: string,
  seed: number,
): Promise<void> {
  const params = new URLSearchParams({
    width: '800',
    height: '800',
    model: 'flux',
    nologo: 'true',
    seed: String(seed),
  });
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${params}`;
  await downloadFile(url, dest);
}

async function generateWithOpenAI(
  prompt: string,
  dest: string,
  apiKey: string,
): Promise<void> {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      response_format: 'url',
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI ${res.status}: ${err}`);
  }

  const json = (await res.json()) as { data?: { url?: string }[] };
  const imageUrl = json.data?.[0]?.url;
  if (!imageUrl) throw new Error('OpenAI tidak mengembalikan URL gambar');
  await downloadFile(imageUrl, dest);
}

function buildImageMeta(filename: string, size: number) {
  const relPath = path.join('uploads', 'image', filename);
  return [
    {
      path: relPath,
      size,
      filename,
      mimetype: 'image/png',
    },
  ];
}

const prisma = new PrismaClient();

async function main() {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const onlyIds = process.env.PRODUCT_IDS?.split(',').map((s) => Number(s.trim())).filter(Boolean);

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const products = await prisma.product.findMany({
    where: onlyIds?.length ? { id: { in: onlyIds } } : undefined,
    orderBy: { id: 'asc' },
  });

  if (products.length === 0) {
    console.log('Tidak ada produk.');
    return;
  }

  const provider = openaiKey ? 'OpenAI DALL-E 3' : 'Pollinations Flux';
  console.log(`Generate ${products.length} gambar via ${provider}\n`);

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const prompt = buildProductImagePrompt({
      name: product.name,
      description: product.description,
      category: product.category,
    });
    const filename = productImageFilename(product.id, product.name);
    const dest = path.join(UPLOAD_DIR, filename);

    console.log(`[${i + 1}/${products.length}] ${product.name}`);
    console.log(`  Prompt: ${prompt.slice(0, 120)}...`);

    if (openaiKey) {
      await generateWithOpenAI(prompt, dest, openaiKey);
    } else {
      await generateWithPollinations(prompt, dest, product.id * 9973);
    }

    const stat = fs.statSync(dest);
    if (stat.size < 5000) {
      throw new Error(`File terlalu kecil (${stat.size} B) — generate gagal untuk ${product.name}`);
    }

    await prisma.product.update({
      where: { id: product.id },
      data: { image: buildImageMeta(filename, stat.size) as object },
    });

    console.log(`  ✓ ${filename} (${(stat.size / 1024).toFixed(0)} KB)\n`);

    if (i < products.length - 1) await sleep(DELAY_MS);
  }

  console.log('Selesai — refresh halaman List Product.');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('Gagal:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
