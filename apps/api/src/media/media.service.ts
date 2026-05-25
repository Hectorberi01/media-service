import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { MediaFile, FileType, Visibility } from './entities/media-file.entity';
import { UploadMediaDto } from './dto/upload-media.dto';
import { UpdateMediaDto } from './dto/update-media.dto';

const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/bmp',
];

const DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
];

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(MediaFile)
    private readonly mediaRepository: Repository<MediaFile>,
    private readonly configService: ConfigService,
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    dto: UploadMediaDto,
  ): Promise<MediaFile> {
    const mimeType = file.mimetype;
    const isImage = IMAGE_MIME_TYPES.includes(mimeType);
    const isDocument = DOCUMENT_MIME_TYPES.includes(mimeType);

    if (!isImage && !isDocument) {
      throw new BadRequestException(`Type de fichier non supporté: ${mimeType}`);
    }

    const fileType = isImage ? FileType.IMAGE : FileType.DOCUMENT;
    const subFolder = isImage ? 'images' : 'documents';
    const fileId = uuidv4();
    let fileName: string;
    let finalPath: string;
    let extension: string;

    const uploadsBase = this.resolveUploadsRoot();

    if (isImage && mimeType !== 'image/gif' && mimeType !== 'image/svg+xml') {
      // Compression et conversion en WebP pour les images
      fileName = `${fileId}.webp`;
      extension = 'webp';
      finalPath = path.join(uploadsBase, subFolder, fileName);

      await sharp(file.buffer || file.path)
        .webp({ quality: 85 })
        .resize({ width: 2048, withoutEnlargement: true })
        .toFile(finalPath);

      // Supprimer le fichier temporaire si nécessaire
      if (file.path) {
        fs.unlinkSync(file.path);
      }
    } else {
      const originalExt = path.extname(file.originalname).slice(1).toLowerCase();
      extension = originalExt || mimeType.split('/')[1];
      fileName = `${fileId}.${extension}`;
      finalPath = path.join(uploadsBase, subFolder, fileName);

      if (file.buffer) {
        fs.writeFileSync(finalPath, file.buffer);
      } else if (file.path) {
        fs.renameSync(file.path, finalPath);
      }
    }

    const relativePath = `/uploads/${subFolder}/${fileName}`;
    const stats = fs.statSync(finalPath);

    const mediaFile = this.mediaRepository.create({
      originalName: file.originalname,
      fileName,
      mimeType: isImage && extension === 'webp' ? 'image/webp' : mimeType,
      extension,
      size: stats.size,
      url: relativePath,
      path: relativePath,
      type: fileType,
      visibility: dto.visibility || Visibility.PUBLIC,
      alt: dto.alt,
      description: dto.description,
    });

    return this.mediaRepository.save(mediaFile);
  }

  async uploadFiles(files: Express.Multer.File[], dto: UploadMediaDto): Promise<MediaFile[]> {
    return Promise.all(files.map((file) => this.uploadFile(file, dto)));
  }

  async findAll(type?: FileType, visibility?: Visibility): Promise<MediaFile[]> {
    const where: any = {};
    if (type) where.type = type;
    if (visibility) where.visibility = visibility;

    return this.mediaRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<MediaFile> {
    const file = await this.mediaRepository.findOne({ where: { id } });
    if (!file) {
      throw new NotFoundException(`Fichier avec l'ID ${id} introuvable`);
    }
    return file;
  }

  async update(id: string, dto: UpdateMediaDto): Promise<MediaFile> {
    const file = await this.findOne(id);
    Object.assign(file, dto);
    return this.mediaRepository.save(file);
  }

  async remove(id: string): Promise<void> {
    const file = await this.findOne(id);
    const subFolder = file.type === FileType.IMAGE ? 'images' : 'documents';
    const absolutePath = path.join(this.resolveUploadsRoot(), subFolder, file.fileName);

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    await this.mediaRepository.remove(file);
  }

  private resolveUploadsRoot(): string {
    const envPath = this.configService.get<string>('UPLOADS_PATH');
    return envPath
      ? path.resolve(envPath)
      : path.join(process.cwd(), '..', '..', 'uploads');
  }

  async replace(id: string, newFile: Express.Multer.File, dto: UploadMediaDto): Promise<MediaFile> {
    await this.remove(id);
    return this.uploadFile(newFile, dto);
  }
}
