import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CategoryResponseDto } from './dto/category-response.dto';
import { plainToInstance } from 'class-transformer';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';

const DEFAULT_CATEGORIES = [
  { name: 'CLOTHING', label: 'Pakaian' },
  { name: 'FOOD', label: 'Makanan' },
  { name: 'BEVERAGE', label: 'Minuman' },
  { name: 'ELECTRONIC', label: 'Elektronik' },
  { name: 'SHOES', label: 'Sepatu' },
  { name: 'SANDALS', label: 'Sandal' },
];

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  normalizeName(input: string): string {
    const name = input
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_')
      .replace(/[^A-Z0-9_]/g, '');
    if (!name) {
      throw new BadRequestException('Nama kategori tidak valid');
    }
    return name;
  }

  private async ensureDefaults() {
    for (const cat of DEFAULT_CATEGORIES) {
      await this.prisma.category.upsert({
        where: { name: cat.name },
        create: cat,
        update: { label: cat.label },
      });
    }
  }

  async findAll(): Promise<CategoryResponseDto[]> {
    try {
      await this.ensureDefaults();
      const rows = await this.prisma.category.findMany({
        orderBy: { label: 'asc' },
      });
      return plainToInstance(CategoryResponseDto, rows);
    } catch (err) {
      handlePrismaError(err, 'Category');
    }
  }

  async create(dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    try {
      const name = dto.name
        ? this.normalizeName(dto.name)
        : this.normalizeName(dto.label);
      const label = dto.label.trim();

      const existing = await this.prisma.category.findUnique({
        where: { name },
      });
      if (existing) {
        throw new ConflictException(`Kategori "${label}" sudah ada`);
      }

      const created = await this.prisma.category.create({
        data: { name, label },
      });
      return plainToInstance(CategoryResponseDto, created);
    } catch (err) {
      handlePrismaError(err, 'Category');
    }
  }

  async remove(id: string): Promise<CategoryResponseDto> {
    try {
      const category = await this.prisma.category.findUnique({
        where: { id },
      });
      if (!category) {
        throw new NotFoundException(`Kategori tidak ditemukan`);
      }

      const productsUsing = await this.prisma.product.count({
        where: { category: { has: category.name } },
      });
      if (productsUsing > 0) {
        throw new BadRequestException(
          `Kategori "${category.label}" masih dipakai oleh ${productsUsing} produk. Ubah kategori produk terlebih dahulu.`,
        );
      }

      const deleted = await this.prisma.category.delete({
        where: { id },
      });
      return plainToInstance(CategoryResponseDto, deleted);
    } catch (err) {
      handlePrismaError(err, 'Category', id);
    }
  }

  async validateNames(names: string[]): Promise<void> {
    if (!names || names.length === 0) return;

    await this.ensureDefaults();
    const normalized = names.map((n) => this.normalizeName(n));
    const found = await this.prisma.category.findMany({
      where: { name: { in: normalized } },
      select: { name: true },
    });
    const foundSet = new Set(found.map((f) => f.name));
    const missing = normalized.filter((n) => !foundSet.has(n));
    if (missing.length > 0) {
      throw new BadRequestException(
        `Kategori belum terdaftar: ${missing.join(', ')}. Tambahkan kategori terlebih dahulu.`,
      );
    }
  }
}
