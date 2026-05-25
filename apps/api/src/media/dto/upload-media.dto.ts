import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Visibility } from '../entities/media-file.entity';

export class UploadMediaDto {
  @ApiProperty({ enum: Visibility, default: Visibility.PUBLIC, required: false })
  @IsOptional()
  @IsEnum(Visibility)
  visibility?: Visibility;

  @ApiProperty({ required: false, description: 'Texte alternatif (pour les images)' })
  @IsOptional()
  @IsString()
  alt?: string;

  @ApiProperty({ required: false, description: 'Description du fichier' })
  @IsOptional()
  @IsString()
  description?: string;
}
