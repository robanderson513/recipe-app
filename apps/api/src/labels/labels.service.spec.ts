import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Label } from './entities/label.entity';
import { LabelsService } from './labels.service';

describe('LabelsService', () => {
  const repository = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    delete: vi.fn(),
    createQueryBuilder: vi.fn()
  };
  const queryBuilder = {
    where: vi.fn().mockReturnThis(),
    getOne: vi.fn()
  };
  let service: LabelsService;

  beforeEach(async () => {
    vi.clearAllMocks();
    repository.createQueryBuilder.mockReturnValue(queryBuilder);
    const module = await Test.createTestingModule({
      providers: [LabelsService, { provide: getRepositoryToken(Label), useValue: repository }]
    }).compile();
    service = module.get(LabelsService);
  });

  it('rejects a case-insensitive duplicate label', async () => {
    queryBuilder.getOne.mockResolvedValue({ id: 'existing-id', name: 'Quick' });

    await expect(service.create({ name: 'quick' })).rejects.toBeInstanceOf(ConflictException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('renames a label when no other label uses the name', async () => {
    const label = { id: 'label-id', name: 'Quick' } as Label;
    repository.findOneBy.mockResolvedValue(label);
    queryBuilder.getOne.mockResolvedValue(null);
    repository.save.mockImplementation(async (value) => value);

    const updatedLabel = await service.update(label.id, { name: 'Fast' });

    expect(updatedLabel.name).toBe('Fast');
    expect(repository.save).toHaveBeenCalledWith(label);
  });

  it('does not rename to another existing label name', async () => {
    const label = { id: 'label-id', name: 'Quick' } as Label;
    repository.findOneBy.mockResolvedValue(label);
    queryBuilder.getOne.mockResolvedValue({ id: 'other-id', name: 'Fast' });

    await expect(service.update(label.id, { name: 'fast' })).rejects.toBeInstanceOf(ConflictException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('reports a missing label during deletion', async () => {
    repository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.delete('missing-id')).rejects.toBeInstanceOf(NotFoundException);
  });
});
