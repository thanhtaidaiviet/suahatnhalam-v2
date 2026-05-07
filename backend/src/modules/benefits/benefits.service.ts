import { Injectable } from '@nestjs/common';
import { BenefitsRepository } from './benefits.repository';
import { CreateBenefitDto, UpdateBenefitDto } from './dto/benefit.dto';
import { Benefit } from './entities/benefit.entity';

@Injectable()
export class BenefitsService {
  constructor(private readonly benefitsRepository: BenefitsRepository) {}

  async create(createBenefitDto: CreateBenefitDto): Promise<Benefit> {
    return this.benefitsRepository.create(createBenefitDto);
  }

  async findAll(): Promise<Benefit[]> {
    return this.benefitsRepository.findAll();
  }

  async findById(id: string): Promise<Benefit | null> {
    return this.benefitsRepository.findById(id);
  }

  async update(id: string, updateBenefitDto: UpdateBenefitDto): Promise<Benefit | null> {
    return this.benefitsRepository.update(id, updateBenefitDto);
  }

  async delete(id: string): Promise<Benefit | null> {
    return this.benefitsRepository.delete(id);
  }
}
