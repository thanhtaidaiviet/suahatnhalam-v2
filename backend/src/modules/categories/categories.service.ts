import { Injectable } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  async create(createDto: CreateCategoryDto) {
    return this.categoriesRepository.create(createDto);
  }

  async findById(id: string) {
    return this.categoriesRepository.findById(id);
  }

  async findAll() {
    return this.categoriesRepository.findAll();
  }

  async update(id: string, updateDto: UpdateCategoryDto) {
    return this.categoriesRepository.update(id, updateDto);
  }

  async delete(id: string) {
    return this.categoriesRepository.delete(id);
  }
}
