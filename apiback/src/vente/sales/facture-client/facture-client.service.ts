import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateFacturClientDto } from './dto/update-facture-client.dto';
import { FactureClientDto } from './dto/facture-client.dto';
const moment = require('moment');

@Injectable()
export class FactureClientService {

    constructor(private prismaService: PrismaService) { }

    async find_all_with_filters(page: number, dto: any) {
        try {
            const perPage = 5;

            const whereClause: any = {
                numFacture: dto.numFacture ? parseInt(dto.numFacture) : undefined,
                referance: dto.referance ? dto.referance : undefined,
                totalPriceTTC: dto.totalPrice ? parseFloat(dto.totalPrice) : undefined,
            };

            const count = await this.prismaService.factureClient.count({
                where: whereClause,
            });

            const data = await this.prismaService.factureClient.findMany({
                where: whereClause,
                include: {
                    client: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                take: perPage,
                skip: perPage * (page - 1),
            });

            return {
                data,
                pagination: {
                    current: parseInt(page.toString(), 10),
                    total: Math.ceil(count / perPage),
                },
            };
        } catch (error) {
            console.error(error);
            return false;
        }
    }

    async last_id() {
        try {
            let lastId = 1;

            const last = await this.prismaService.factureClient.findFirst({
                orderBy: {
                    createdAt: 'desc',
                },
                select: {
                    IdIncrement: true
                }
            });

            if (last) {
                lastId = last.IdIncrement + 1;
            }

            return lastId;
        } catch (error) {
            return false;
        }
    }

    async create(dto: FactureClientDto) {
        try {

            delete dto.details;

            const create = await this.prismaService.factureClient.create({
                data: {
                    // ❌ supprimé userIdCreated
                    hasInvoice: dto.hasInvoice,
                    referance: dto.referance,
                    IdIncrement: dto.IdIncrement,
                    numFacture: dto.numFacture,
                    attechement: dto.attechement,
                    clientId: dto.clientId,
                    totalPriceHT: dto.totalPriceHT ?? 0,
                    totalDiscount: dto.totalDiscount ?? 0,
                    totalPriceNet: dto.totalPriceNet ?? 0,
                    totalTva: dto.totalTva ?? 0,
                    timbreFiscal: dto.timbreFiscal ?? 1,
                    totalPriceTTC: dto.totalPriceTTC ?? 0,
                    date: dto.date
                }
            });

            return create;

        } catch (error) {
            console.log(error);
            return false;
        }
    }

    async update(id: string, dto: UpdateFacturClientDto) {
        try {

            delete dto.details;

            const update = await this.prismaService.factureClient.update({
                where: { id },
                data: {
                    referance: dto.referance,
                    clientId: dto.clientId,
                    totalPriceHT: dto.totalPriceHT ?? 0,
                    totalDiscount: dto.totalDiscount ?? 0,
                    totalPriceNet: dto.totalPriceNet ?? 0,
                    totalTva: dto.totalTva ?? 0,
                    timbreFiscal: dto.timbreFiscal ?? 1,
                    totalPriceTTC: dto.totalPriceTTC ?? 0,
                    date: dto.date
                },
            });

            return update;

        } catch (error) {
            console.log(error);
            return false;
        }
    }

    async delete(id: string) {
        try {
            await this.prismaService.factureClient.delete({
                where: { id }
            });
            return true;
        } catch (error) {
            return false;
        }
    }

    async find_by_unique_fields(referance: string, id?: string) {
        try {

            const filters: any[] = []; // ✅ correction

            if (referance && referance.trim() !== "") {
                filters.push({ referance });
            }

            if (filters.length === 0) {
                return false;
            }

            const client = await this.prismaService.factureClient.findFirst({
                where: {
                    AND: [
                        {
                            id: {
                                not: id,
                            },
                        },
                        {
                            OR: filters,
                        },
                    ],
                },
                select: {
                    numFacture: true,
                    referance: true,
                },
            });

            if (!client) return null;

            const conflicts: string[] = [];

            if (client.referance === referance) {
                conflicts.push('référence');
            }

            return conflicts;

        } catch (error) {
            return false;
        }
    }

    async update_attechmennt(id: string, attechement: string, hasInvoice: boolean) {
        try {
            const data = await this.prismaService.factureClient.update({
                where: { id },
                data: {
                    attechement,
                    hasInvoice
                }
            });
            return data;
        } catch (error) {
            return false;
        }
    }

    async find_data_by_id(id: string) {
        try {
            const data = await this.prismaService.factureClient.findUnique({
                where: { id },
            });
            return data;
        } catch (error) {
            return false;
        }
    }

    async find_by_id(id: string) {
        try {
            const data = await this.prismaService.factureClient.findUnique({
                where: { id },
                include: {
                    client: true,
                    details: {
                        select: {
                            productId: true,
                            basePrice: true,
                            unitPrice: true,
                            quantity: true,
                            discount: true,
                            totalDiscount: true,
                            tva: true,
                            totalTva: true,
                            totalPriceHT: true,
                        }
                    }
                }
            });

            return data;

        } catch (error) {
            console.log(error);
            return false;
        }
    }
}