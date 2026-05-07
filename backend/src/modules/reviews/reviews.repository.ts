import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';

@Injectable()
export class ReviewsRepository {
  constructor(@InjectRepository(Review) private reviewsRepo: Repository<Review>) {}

  async create(createReviewDto: CreateReviewDto): Promise<Review> {
    const review = this.reviewsRepo.create();
    Object.assign(review, createReviewDto);
    return this.reviewsRepo.save(review);
  }

  async findAll(): Promise<Review[]> {
    return this.reviewsRepo.find({ where: { isActive: true }, order: { order: 'ASC' } });
  }

  async findById(id: string): Promise<Review | null> {
    return this.reviewsRepo.findOne({ where: { id } });
  }

  async update(id: string, updateReviewDto: UpdateReviewDto): Promise<Review | null> {
    const review = await this.reviewsRepo.findOne({ where: { id } });
    if (!review) return null;
    Object.assign(review, updateReviewDto);
    return this.reviewsRepo.save(review);
  }

  async delete(id: string): Promise<Review | null> {
    const review = await this.reviewsRepo.findOne({ where: { id } });
    if (!review) return null;
    await this.reviewsRepo.delete({ id });
    return review;
  }
}
