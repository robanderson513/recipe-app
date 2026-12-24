import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Label } from './entities/label.entity';
import { CreateLabelDto } from './dto/create-label.dto';

@Injectable()
export class LabelsService {
  constructor(
    @InjectRepository(Label)
    private readonly labelRepository: Repository<Label>
  ) {}

  create(label: CreateLabelDto): Promise<Label> {
    const labelEntity = this.mapCreateLabelDtoToEntity(label);
    const labelSave = this.labelRepository.create(labelEntity);

    return this.labelRepository.save(labelSave);
  }

  private mapCreateLabelDtoToEntity(createLabelDto: CreateLabelDto): Label {
    const label = new Label();
    label.name = createLabelDto.name;
    return label;
  }
}
