import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Benefit } from './entities/benefit.entity';
import { CreateBenefitDto, UpdateBenefitDto } from './dto/benefit.dto';

@Injectable()
export class BenefitsRepository {
  constructor(@InjectRepository(Benefit) private benefitsRepo: Repository<Benefit>) {}

  async create(createBenefitDto: CreateBenefitDto): Promise<Benefit> {
    const benefit = this.benefitsRepo.create();
    Object.assign(benefit, createBenefitDto);
    return this.benefitsRepo.save(benefit);
  }

  async findAll(): Promise<Benefit[]> {
    return this.benefitsRepo.find({ where: { isActive: true }, order: { order: 'ASC' } });
  }

  async findById(id: string): Promise<Benefit | null> {
    return this.benefitsRepo.findOne({ where: { id } });
  }

  async update(id: string, updateBenefitDto: UpdateBenefitDto): Promise<Benefit | null> {
    const benefit = await this.benefitsRepo.findOne({ where: { id } });
    if (!benefit) return null;
    Object.assign(benefit, updateBenefitDto);
    return this.benefitsRepo.save(benefit);
  }

  async delete(id: string): Promise<Benefit | null> {
    const benefit = await this.benefitsRepo.findOne({ where: { id } });
    if (!benefit) return null;
    await this.benefitsRepo.delete({ id });
    return benefit;
  }
}
