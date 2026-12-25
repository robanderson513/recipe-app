import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Label } from '../labels/entities/label.entity';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { Recipe } from './entities/recipe.entity';
import { RecipesService } from './recipes.service';

describe('RecipesService', () => {
  const recipesRepository = {
    find: vi.fn(),
    create: vi.fn(),
    save: vi.fn()
  };
  const labelsRepository = {
    findBy: vi.fn()
  };
  let service: RecipesService;

  const recipeDto: CreateRecipeDto = {
    name: 'Lemon pasta',
    description: 'A bright pasta.',
    labelIds: ['label-id'],
    ingredients: [{ name: 'Lemon' }],
    steps: ['Cook the pasta.']
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        RecipesService,
        { provide: getRepositoryToken(Recipe), useValue: recipesRepository },
        { provide: getRepositoryToken(Label), useValue: labelsRepository }
      ]
    }).compile();
    service = module.get(RecipesService);
  });

  it('attaches valid labels before saving a recipe', async () => {
    const label = { id: 'label-id', name: 'Quick' } as Label;
    labelsRepository.findBy.mockResolvedValue([label]);
    recipesRepository.create.mockImplementation((recipe) => recipe);
    recipesRepository.save.mockImplementation(async (recipe) => recipe);

    const recipe = await service.create(recipeDto);

    expect(recipe.labels).toEqual([label]);
    expect(recipesRepository.save).toHaveBeenCalledOnce();
  });

  it('rejects a recipe when a label id is missing', async () => {
    labelsRepository.findBy.mockResolvedValue([]);

    await expect(service.create(recipeDto)).rejects.toBeInstanceOf(BadRequestException);
    expect(recipesRepository.save).not.toHaveBeenCalled();
  });

  it('loads label relations for the recipe list', async () => {
    recipesRepository.find.mockResolvedValue([]);

    await service.findAll();

    expect(recipesRepository.find).toHaveBeenCalledWith({
      relations: { labels: true },
      order: { createdAt: 'DESC' }
    });
  });
});
