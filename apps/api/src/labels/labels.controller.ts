import { Body, Controller, Post } from '@nestjs/common';
import { LabelsService } from './labels.service';
import { CreateLabelDto } from './dto/create-label.dto';
import { Label } from './entities/label.entity';

@Controller('labels')
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) {}

  @Post()
  createLabel(@Body() label: CreateLabelDto): Promise<Label> {
    return this.labelsService.create(label);
  }
}
