import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MathematicsService } from 'src/utility/mathematics/mathematics.service';
import { DetailFactureClientDto } from './dto/detail-facture-client.dto';

@Injectable()
export class DetailFactureClientService {

    constructor(
        private prismaService: PrismaService,
        private mathematicsService: MathematicsService,
    ) { }

    async create(dtoList: DetailFactureClientDto[], factureId: string) {
        try {

            for (const dto of dtoList) {

                let basePrice = dto.unitPrice;

                let totalDiscount = this.mathematicsService.calc_discount(basePrice, dto.discount);

                let unitPrice = basePrice - totalDiscount;

                let totalPriceHT = this.mathematicsService.calc_total_HT(unitPrice, dto.quantity);

                let totalTva = this.mathematicsService.calc_TVA(totalPriceHT, dto.tva);

                const create = await this.prismaService.detailFactureClient.create({
                    data: {
                        productId: dto.productId, // ⚠️ on prend directement depuis dto
                        product: dto.product,     // ⚠️ important (car plus de productService)
                        unityQuantityId: "default-id", 
                        unityQuantity: dto.unityQuantity,
                        basePrice: basePrice,
                        unitPrice: unitPrice,
                        quantity: dto.quantity,
                        discount: dto.discount,
                        totalDiscount,
                        tva: dto.tva,
                        totalTva,
                        totalPriceHT: totalPriceHT,
                        factureId,
                    }
                });

                if (!create) {
                    return false;
                }
            }

            return true;

        } catch (error) {
            return false;
        }
    }

    async create_in_update(dtoList: DetailFactureClientDto[], factureId: string) {
        try {

            for (const dto of dtoList) {

                let basePrice = dto.unitPrice;

                let totalDiscount = this.mathematicsService.calc_discount(basePrice, dto.discount);

                let unitPrice = basePrice - totalDiscount;

                let totalPriceHT = this.mathematicsService.calc_total_HT(unitPrice, dto.quantity);

                let totalTva = this.mathematicsService.calc_TVA(totalPriceHT, dto.tva);

                const create = await this.prismaService.detailFactureClient.create({
                    data: {
                        productId: dto.productId,
                        product: dto.product,
                        unityQuantityId: "default-id", 
                        unityQuantity: dto.unityQuantity,
                        basePrice: basePrice,
                        unitPrice: unitPrice,
                        quantity: dto.quantity,
                        discount: dto.discount,
                        totalDiscount,
                        tva: dto.tva,
                        totalTva,
                        totalPriceHT: totalPriceHT,
                        factureId,
                    }
                });

                if (!create) {
                    return false;
                }
            }

            return true;

        } catch (error) {
            return false;
        }
    }

    async delete_many(factureId: string) {
        try {
            await this.prismaService.detailFactureClient.deleteMany({
                where: { factureId }
            });
            return true;
        } catch (error) {
            return false;
        }
    }
}