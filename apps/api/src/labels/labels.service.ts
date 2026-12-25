import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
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

  findAll(): Promise<Label[]> {
    return this.labelRepository.find({ order: { name: 'ASC' } });
  }

  async create(label: CreateLabelDto): Promise<Label> {
    const existingLabel = await this.findByName(label.name);

    if (existingLabel != null) {
      throw new ConflictException(`A label named "${label.name}" already exists.`);
    }

    const labelEntity = this.mapCreateLabelDtoToEntity(label);
    const labelSave = this.labelRepository.create(labelEntity);

    return this.labelRepository.save(labelSave);
  }

  async update(id: string, label: CreateLabelDto): Promise<Label> {
    const labelEntity = await this.labelRepository.findOneBy({ id });
    if (labelEntity == null) {
      throw new NotFoundException('Label not found.');
    }

    const existingLabel = await this.findByName(label.name);
    if (existingLabel != null && existingLabel.id !== id) {
      throw new ConflictException(`A label named "${label.name}" already exists.`);
    }

    labelEntity.name = label.name;
    return this.labelRepository.save(labelEntity);
  }

  async delete(id: string): Promise<void> {
    const result = await this.labelRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Label not found.');
    }
  }

  private findByName(name: string): Promise<Label | null> {
    return this.labelRepository
      .createQueryBuilder('label')
      .where('LOWER(label.name) = LOWER(:name)', { name })
      .getOne();
  }

  private mapCreateLabelDtoToEntity(createLabelDto: CreateLabelDto): Label {
    const label = new Label();
    label.name = createLabelDto.name;
    return label;
  }
}
