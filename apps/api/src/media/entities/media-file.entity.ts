import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum FileType {
  IMAGE = 'IMAGE',
  DOCUMENT = 'DOCUMENT',
}

export enum Visibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
}

@Entity('media_files')
export class MediaFile {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'photo.jpg' })
  @Column()
  originalName: string;

  @ApiProperty({ example: 'abc123.webp' })
  @Column()
  fileName: string;

  @ApiProperty({ example: 'image/webp' })
  @Column()
  mimeType: string;

  @ApiProperty({ example: 'webp' })
  @Column()
  extension: string;

  @ApiProperty({ example: 204800 })
  @Column('bigint')
  size: number;

  @ApiProperty({ example: 'https://media.example.fr/uploads/images/abc123.webp' })
  @Column()
  url: string;

  @ApiProperty({ example: '/uploads/images/abc123.webp' })
  @Column()
  path: string;

  @ApiProperty({ enum: FileType })
  @Column({ type: 'enum', enum: FileType })
  type: FileType;

  @ApiProperty({ enum: Visibility, default: Visibility.PUBLIC })
  @Column({ type: 'enum', enum: Visibility, default: Visibility.PUBLIC })
  visibility: Visibility;

  @ApiProperty({ nullable: true })
  @Column({ nullable: true })
  alt: string;

  @ApiProperty({ nullable: true })
  @Column({ nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
