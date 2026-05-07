import { Injectable } from '@nestjs/common';
import { ProductsRepository } from './products.repository';
import { CreateProductDto, UpdateProductDto, FilterProductsDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async create(createProductDto: CreateProductDto) {
    return this.productsRepository.create(createProductDto);
  }

  async findById(id: string) {
    return this.productsRepository.findById(id);
  }

  async findAll(filters: FilterProductsDto) {
    return this.productsRepository.findAll(filters);
  }

  async search(query: string, skip = 0, limit = 20) {
    return this.productsRepository.search(query, skip, limit);
  }

  async update(id: string, updateDto: UpdateProductDto) {
    return this.productsRepository.update(id, updateDto);
  }

  async delete(id: string) {
    return this.productsRepository.delete(id);
  }

  async reduceStock(id: string, quantity: number) {
    return this.productsRepository.reduceStock(id, quantity);
  }

  async findByCategory(categoryId: string, skip = 0, limit = 20) {
    return this.productsRepository.findByCategory(categoryId, skip, limit);
  }
}
