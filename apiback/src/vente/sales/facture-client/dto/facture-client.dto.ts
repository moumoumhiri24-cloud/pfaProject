import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DetailFactureClientDto } from '../detail-facture-client/dto/detail-facture-client.dto';

export class FactureClientDto {
  @IsNotEmpty()
  @IsNumber()
  numFacture: number;

  @IsOptional()
  @IsNumber()
  IdIncrement: number;

  @IsNotEmpty()
  @IsString()
  clientId: string;

  @IsNotEmpty()
  @IsString()
  referance: string;

  @IsNotEmpty()
  @IsDate()
  date: Date;

  @IsOptional()
  @IsNumber()
  totalPriceHT?: number;

  @IsOptional()
  @IsNumber()
  totalDiscount?: number;

  @IsOptional()
  @IsNumber()
  totalPriceNet?: number;

  @IsOptional()
  @IsNumber()
  totalTva?: number;

  @IsOptional()
  @IsNumber()
  timbreFiscal?: number;

  @IsOptional()
  @IsNumber()
  totalPriceTTC?: number;

  @IsOptional()
  attechement?: any;

  hasInvoice: boolean;

  userIdCreated: string;

  @ValidateNested({ each: true })
  @Type(() => DetailFactureClientDto)
  details?: DetailFactureClientDto[];
}
