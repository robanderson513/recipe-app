import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { LabelsService } from './labels.service';
import { CreateLabelDto } from './dto/create-label.dto';
import { Label } from './entities/label.entity';

@Controller('labels')
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) {}

  @Get()
  findAll(): Promise<Label[]> {
    return this.labelsService.findAll();
  }

  @Post()
  createLabel(@Body() label: CreateLabelDto): Promise<Label> {
    return this.labelsService.create(label);
  }

  @Patch(':id')
  updateLabel(@Param('id', ParseUUIDPipe) id: string, @Body() label: CreateLabelDto): Promise<Label> {
    return this.labelsService.update(id, label);
  }

  @Delete(':id')
  deleteLabel(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.labelsService.delete(id);
  }
}
