import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseInterceptors,
  UseGuards,
  UploadedFile,
  UploadedFiles,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
  ApiQuery,
  ApiSecurity,
  ApiHeader,
  ApiParam,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { ClientIdGuard } from '../auth/client-id.guard';
import { MediaService } from './media.service';
import { MediaFile, FileType, Visibility } from './entities/media-file.entity';
import { UploadMediaDto } from './dto/upload-media.dto';
import { UpdateMediaDto } from './dto/update-media.dto';

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MAX_FILES_PER_BATCH = 20;

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'image/svg+xml', 'image/bmp',
  'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain', 'text/csv',
];

const multerFileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
): void => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestException(`Type non autorisé: ${file.mimetype}`), false);
  }
};

@ApiTags('media')
@UseGuards(ClientIdGuard)
@ApiSecurity('x-client-id')
@ApiHeader({
  name: 'x-client-id',
  description: 'Identifiant client défini dans le .env (CLIENT_ID)',
  required: true,
  example: 'mon-projet-client',
})
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: multerFileFilter,
    }),
  )
  @ApiOperation({
    summary: 'Uploader un fichier',
    description:
      'Upload une image (jpg, png, webp, gif, svg, bmp) ou un document (pdf, docx, xlsx, txt, csv). ' +
      'Les images sont automatiquement converties en WebP et redimensionnées à 2048px max.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Fichier à uploader (max 50 MB)' },
        visibility: { type: 'string', enum: ['PUBLIC', 'PRIVATE'], default: 'PUBLIC' },
        alt: { type: 'string', description: 'Texte alternatif (images uniquement)' },
        description: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 201, type: MediaFile, description: 'Fichier uploadé avec succès' })
  @ApiResponse({ status: 400, description: 'Type non autorisé ou fichier manquant' })
  @ApiResponse({ status: 401, description: 'X-CLIENT-ID invalide ou manquant' })
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadMediaDto,
  ): Promise<MediaFile> {
    if (!file) throw new BadRequestException('Aucun fichier fourni');
    return this.mediaService.uploadFile(file, dto);
  }

  @Post('upload/batch')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FilesInterceptor('files', MAX_FILES_PER_BATCH, {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: multerFileFilter,
    }),
  )
  @ApiOperation({
    summary: `Uploader plusieurs fichiers (max ${MAX_FILES_PER_BATCH})`,
    description:
      'Envoie jusqu\'à 20 fichiers en une seule requête. ' +
      'Chaque image est convertie en WebP automatiquement. ' +
      'Utiliser le champ `files[]` en multipart/form-data.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['files'],
      properties: {
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: `Fichiers à uploader (max ${MAX_FILES_PER_BATCH}, 50 MB chacun)`,
        },
        visibility: { type: 'string', enum: ['PUBLIC', 'PRIVATE'], default: 'PUBLIC' },
        alt: { type: 'string' },
        description: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 201, type: [MediaFile], description: 'Fichiers uploadés avec succès' })
  @ApiResponse({ status: 400, description: 'Type non autorisé ou aucun fichier fourni' })
  @ApiResponse({ status: 401, description: 'X-CLIENT-ID invalide ou manquant' })
  async uploadBatch(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() dto: UploadMediaDto,
  ): Promise<MediaFile[]> {
    if (!files?.length) throw new BadRequestException('Aucun fichier fourni');
    return this.mediaService.uploadFiles(files, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Lister les fichiers',
    description: 'Retourne tous les fichiers, avec filtres optionnels par type et visibilité.',
  })
  @ApiQuery({ name: 'type', enum: FileType, required: false, description: 'Filtrer par type' })
  @ApiQuery({ name: 'visibility', enum: Visibility, required: false, description: 'Filtrer par visibilité' })
  @ApiResponse({ status: 200, type: [MediaFile], description: 'Liste des fichiers' })
  findAll(
    @Query('type') type?: FileType,
    @Query('visibility') visibility?: Visibility,
  ): Promise<MediaFile[]> {
    return this.mediaService.findAll(type, visibility);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un fichier par son ID' })
  @ApiParam({ name: 'id', description: 'UUID du fichier' })
  @ApiResponse({ status: 200, type: MediaFile })
  @ApiResponse({ status: 404, description: 'Fichier introuvable' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<MediaFile> {
    return this.mediaService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Modifier les métadonnées',
    description: 'Met à jour la visibilité, le texte alt ou la description. Ne remplace pas le fichier.',
  })
  @ApiParam({ name: 'id', description: 'UUID du fichier' })
  @ApiResponse({ status: 200, type: MediaFile })
  @ApiResponse({ status: 404, description: 'Fichier introuvable' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMediaDto,
  ): Promise<MediaFile> {
    return this.mediaService.update(id, dto);
  }

  @Put(':id/replace')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  @ApiOperation({
    summary: 'Remplacer un fichier',
    description: 'Supprime l\'ancien fichier (BDD + disque) et uploade le nouveau à sa place.',
  })
  @ApiParam({ name: 'id', description: 'UUID du fichier à remplacer' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        visibility: { type: 'string', enum: ['PUBLIC', 'PRIVATE'] },
        alt: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, type: MediaFile })
  @ApiResponse({ status: 404, description: 'Fichier introuvable' })
  replace(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadMediaDto,
  ): Promise<MediaFile> {
    if (!file) throw new BadRequestException('Aucun fichier fourni');
    return this.mediaService.replace(id, file, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Supprimer un fichier',
    description: 'Supprime l\'entrée en base de données ET le fichier physique sur le disque.',
  })
  @ApiParam({ name: 'id', description: 'UUID du fichier à supprimer' })
  @ApiResponse({ status: 204, description: 'Fichier supprimé' })
  @ApiResponse({ status: 404, description: 'Fichier introuvable' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.mediaService.remove(id);
  }
}
