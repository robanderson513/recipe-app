import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecipesService } from './recipes.service';
import { RecipesController } from './recipes.controller';
import { Recipe } from './entities/recipe.entity';
import { Label } from '../labels/entities/label.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, Label])],
  controllers: [RecipesController],
  providers: [RecipesService]
})
export class RecipesModule {}
