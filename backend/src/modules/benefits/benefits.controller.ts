import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { BenefitsService } from './benefits.service';
import { CreateBenefitDto, UpdateBenefitDto } from './dto/benefit.dto';

@Controller('api/benefits')
export class BenefitsController {
  constructor(private readonly benefitsService: BenefitsService) {}

  @Post()
  create(@Body() createBenefitDto: CreateBenefitDto) {
    return this.benefitsService.create(createBenefitDto);
  }

  @Get()
  findAll() {
    return this.benefitsService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.benefitsService.findById(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateBenefitDto: UpdateBenefitDto) {
    return this.benefitsService.update(id, updateBenefitDto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.benefitsService.delete(id);
  }
}
