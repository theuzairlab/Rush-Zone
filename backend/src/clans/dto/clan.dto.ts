import { IsOptional, IsString } from 'class-validator';

export class CreateClanDto {
  @IsString()
  name!: string;

  @IsString()
  tag!: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateClanDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  tag?: string;

  @IsString()
  @IsOptional()
  description?: string;
}
