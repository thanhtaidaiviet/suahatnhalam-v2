import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesRepository {
  constructor(@InjectRepository(Category) private categoriesRepo: Repository<Category>) {}

  private generateSlug(text: string): string {
    return text
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '')
      .replace(/--+/g, '-');
  }

  async create(createDto: CreateCategoryDto): Promise<Category> {
    const category = this.categoriesRepo.create();
    const slug = this.generateSlug(createDto.name) + '-' + Date.now().toString().slice(-4);
    Object.assign(category, createDto, { slug });
    return this.categoriesRepo.save(category);
  }

  async findById(id: string): Promise<Category> {
    const category = await this.categoriesRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async findAll(): Promise<Category[]> {
    return this.categoriesRepo.find({ order: { order: 'ASC' } });
  }

  async update(id: string, updateDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.categoriesRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    Object.assign(category, updateDto);
    return this.categoriesRepo.save(category);
  }

  async delete(id: string): Promise<void> {
    const result = await this.categoriesRepo.delete({ id });
    if (!result.affected) throw new NotFoundException('Category not found');
  }
}
