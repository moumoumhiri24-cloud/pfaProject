import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Query, Res, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FactureClientService } from './facture-client.service';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { FilesInterceptor } from '@nestjs/platform-express';
import { GetUser } from 'src/auth/auth/decorator';
import { multerConfig } from 'src/multer';
import { MathematicsService } from 'src/utility/mathematics/mathematics.service';
import { utilityService } from 'src/utility/service.service';
import { DetailFactureClientService } from './detail-facture-client/detail-facture-client.service';
import { FactureClientDto } from './dto/facture-client.dto';
import { UpdateFacturClientDto } from './dto/update-facture-client.dto';
const moment = require('moment');
import * as fs from 'fs';
import * as path from 'path';
import type  { Response } from 'express';

@UseGuards(AuthGuard("jwt"))
@Controller('facture-client')
export class FactureClientController {
  constructor(
    private readonly factureClientService: FactureClientService,
    private utilityService: utilityService,
    private configService: ConfigService,
    private mathematicsService: MathematicsService,
    private detailFactureService: DetailFactureClientService
  ) {}

  @Post('fetch_all')
  async findAllWithFilters(
    @Body() dto: { clientId?: string; IdIncrement?: number; totalPrice?: number },
    @Query('page') page: number = 1
  ) {
    const data = await this.factureClientService.find_all_with_filters(page, dto);
    if (!data) throw new ForbiddenException("Erreur serveur");
    return { status: 200, data };
  }

  @Get('last_id')
  async lastId() {
    let data: any = await this.factureClientService.last_id();
    if (!data) throw new ForbiddenException("Erreur lors de la récupération du dernier ID");
    data = moment().year() + data.toString().padStart(3, '0');
    return { status: 200, data };
  }

  @UseInterceptors(FilesInterceptor('attachment', 1, multerConfig))
  @Post('')
  async createFacture(
    @Body() dto: any,
    @GetUser('id') userId: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (dto.details && typeof dto.details === 'string') dto.details = JSON.parse(dto.details);

    const conflicts = await this.factureClientService.find_by_unique_fields(dto.referance);
    if (conflicts && conflicts.length > 0) {
      const conflictFields = conflicts.join(' et ');
      const msg = `Une facture avec le même ${conflictFields} existe déjà.`;
      if (files?.length) this.utilityService.deleteFile(path.join(this.configService.get('FILES_PATH')!, files[0].filename));
      throw new ForbiddenException(msg);
    }

    if (files?.length) dto.attechement = files[0].filename;
    const hasInvoice = !!dto.attechement;

    const idIncrement = (await this.factureClientService.last_id()) || 0;
    const numFacture = `${moment().year()}${idIncrement.toString().padStart(3, '0')}`;

    const formatDto: FactureClientDto = {
      userIdCreated: userId,
      date: new Date(dto.date),
      hasInvoice,
      referance: dto.referance,
      clientId: dto.clientId,
      numFacture: parseInt(numFacture),
      attechement: dto.attechement,
      timbreFiscal: dto.timbreFiscal,
      IdIncrement: idIncrement,
      ...(dto.details ? this.mathematicsService.calc_Facture_From_Details(dto.details) : {})
    };

    const createFacture = await this.factureClientService.create(formatDto);
    if (!createFacture) {
      if (files?.length) this.utilityService.deleteFile(path.join(this.configService.get('FILES_PATH')!, files[0].filename));
      throw new ForbiddenException("Erreur serveur lors de la création de la facture");
    }

    const createDetails = await this.detailFactureService.create(dto.details, createFacture.id);
    if (!createDetails) {
      await this.factureClientService.delete(createFacture.id);
      await this.detailFactureService.delete_many(createFacture.id);
      throw new ForbiddenException("Erreur serveur lors de la création des détails de la facture");
    }

    return { status: 200, data: "ok" };
  }

  @Patch('/:id')
  async updateFacture(@Param('id') id: string, @Body() dto: any) {
    if (dto.details && typeof dto.details === 'string') dto.details = JSON.parse(dto.details);

    const facture = await this.factureClientService.find_by_id(id);
    if (!facture) throw new ForbiddenException("Facture non trouvée !");

    const conflicts = await this.factureClientService.find_by_unique_fields(dto.referance, id);
    if (conflicts && conflicts.length > 0) throw new ForbiddenException(`Une facture avec le même ${conflicts.join(' et ')} existe déjà.`);

    const formatDtoUpdate: UpdateFacturClientDto = {
      date: new Date(dto.date),
      referance: dto.referance,
      clientId: dto.clientId,
      attechement: dto.attechement,
      timbreFiscal: dto.timbreFiscal,
      ...(dto.details ? this.mathematicsService.calc_Facture_From_Details(dto.details) : {})
    };

    const updateFacture = await this.factureClientService.update(id, formatDtoUpdate);
    if (!updateFacture) throw new ForbiddenException("Erreur serveur lors de la mise à jour de la facture");

    await this.detailFactureService.delete_many(updateFacture.id);
    const createDetails = await this.detailFactureService.create_in_update(dto.details, updateFacture.id);
    if (!createDetails) throw new ForbiddenException("Erreur serveur lors de la création des détails de la facture");

    return { status: 200, data: "ok" };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const facture = await this.factureClientService.find_by_id(id);
    if (!facture) throw new ForbiddenException("Facture introuvable");

    facture.date = moment(facture.date).format('YYYY-MM-DD');
    const formattedFacture = { ...facture, IdIncrement: facture.IdIncrement.toString().padStart(3, '0') };
    return { status: 200, data: formattedFacture };
  }

  @Post('update-attachment/:id')
  @UseInterceptors(FilesInterceptor('attachment', 1, multerConfig))
  async updateAttachment(@Param('id') id: string, @UploadedFiles() files: Express.Multer.File[], @Res() res) {
    const facture = await this.factureClientService.find_data_by_id(id);
    if (!facture) throw new ForbiddenException("Facture introuvable");

    if (facture.attechement) {
      const oldFilePath = path.join(this.configService.get('FILES_PATH')!, facture.attechement);
      if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
    }

    let attechement: string | null = null;
    if (files?.length) attechement = files[0].filename;
    const hasInvoice = !!attechement;

    const updatedFacture = await this.factureClientService.update_attechmennt(id, attechement ?? '', hasInvoice);
    if (!updatedFacture) throw new ForbiddenException("Erreur serveur lors de la mise à jour du fichier");

    return res.status(200).json({ status: 'success', data: updatedFacture });
  }

  @Get('delete_file/:id/:file')
  async deleteFile(@Res() res: Response, @Param('file') file: string, @Param('id') id: string) {
    const oldFilePath = path.join(this.configService.get('FILES_PATH')!, file);
    if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);

    const updatedFacture = await this.factureClientService.update_attechmennt(id, "", false);
    if (!updatedFacture) throw new ForbiddenException("Erreur serveur lors de la mise à jour du fichier");

    return res.status(200).json({ status: 'success', message: 'File deleted successfully' });
  }
}