import { IsOptional, IsString } from 'class-validator';

export class CreatePostDto {
  @IsString()
  content!: string;

  @IsString()
  @IsOptional()
  mediaUrl?: string;
}
