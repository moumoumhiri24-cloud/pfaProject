import { IsString, IsNumber, IsOptional, IsDate, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { DetailFactureClientDto } from '../detail-facture-client/dto/detail-facture-client.dto';

export class UpdateFacturClientDto {
  @IsDate()
  @IsOptional()
  date?: Date;

  @IsString()
  @IsOptional()
  referance?: string;

  @IsString()
  @IsOptional()
  clientId?: string;

  @IsString()
  @IsOptional()
  attechement?: string;

  @IsNumber()
  @IsOptional()
  timbreFiscal?: number;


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
  totalPriceTTC?: number;


  @ValidateNested({ each: true })
  @Type(() => DetailFactureClientDto)
  details?: DetailFactureClientDto[];
}

 