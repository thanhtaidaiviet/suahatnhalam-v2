import { Injectable } from '@nestjs/common';
import { ReviewsRepository } from './reviews.repository';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { Review } from './entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(private readonly reviewsRepository: ReviewsRepository) {}

  async create(createReviewDto: CreateReviewDto): Promise<Review> {
    return this.reviewsRepository.create(createReviewDto);
  }

  async findAll(): Promise<Review[]> {
    return this.reviewsRepository.findAll();
  }

  async findById(id: string): Promise<Review | null> {
    return this.reviewsRepository.findById(id);
  }

  async update(id: string, updateReviewDto: UpdateReviewDto): Promise<Review | null> {
    return this.reviewsRepository.update(id, updateReviewDto);
  }

  async delete(id: string): Promise<Review | null> {
    return this.reviewsRepository.delete(id);
  }
}
