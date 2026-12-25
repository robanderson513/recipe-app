import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { CreateIngredientDto } from '../dto/create-ingredient.dto';
import { Label } from '../../labels/entities/label.entity';

@Entity({ name: 'recipe' })
export class Recipe {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description!: string | null;

  @Column({ type: 'jsonb' })
  ingredients!: CreateIngredientDto[];

  @Column({ type: 'jsonb' })
  steps!: string[];

  @ManyToMany(() => Label, (label) => label.recipes)
  @JoinTable({ name: 'recipe_label' })
  labels!: Label[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
