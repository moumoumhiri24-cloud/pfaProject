import { IsMongoId, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class DetailFactureClientDto {
  @IsString()
  @IsNotEmpty()
  productId: string;
  @IsString()
  product: string; // ✅ ajouté

  @IsString()
  unityQuantity: string; // ✅ ajouté
  @IsNumber()
  basePrice: number;

  @IsNumber()
  unitPrice: number;

  @IsNumber()
  quantity: number;

  @IsNumber()
  discount: number;

  @IsNumber()
  totalDiscount: number;

  @IsNumber()
  tva: number;

  @IsNumber()
  totalTva: number;

  @IsNumber()
  totalPriceHT: number;

  @IsString()
  factureId: string;

  

}
