import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Recipe } from './entities/recipe.entity';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { Label } from '../labels/entities/label.entity';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe)
    private readonly recipesRepository: Repository<Recipe>,
    @InjectRepository(Label)
    private readonly labelsRepository: Repository<Label>
  ) {}

  findAll(): Promise<Recipe[]> {
    return this.recipesRepository.find({
      relations: { labels: true },
      order: { createdAt: 'DESC' }
    });
  }

  async create(recipe: CreateRecipeDto): Promise<Recipe> {
    const labels = recipe.labelIds.length === 0 ? [] : await this.labelsRepository.findBy({ id: In(recipe.labelIds) });

    if (labels.length !== recipe.labelIds.length) {
      throw new BadRequestException('One or more selected labels do not exist.');
    }

    const recipeEntity = this.mapCreateRecipeDtoToEntity(recipe, labels);
    const recipeSave = this.recipesRepository.create(recipeEntity);

    return this.recipesRepository.save(recipeSave);
  }

  private mapCreateRecipeDtoToEntity(createRecipeDto: CreateRecipeDto, labels: Label[]): Recipe {
    const recipe = new Recipe();
    recipe.name = createRecipeDto.name;
    recipe.description = createRecipeDto.description;
    recipe.labels = labels;
    recipe.ingredients = createRecipeDto.ingredients;
    recipe.steps = createRecipeDto.steps;
    return recipe;
  }
}
