import { Injectable } from '@nestjs/common';

@Injectable()
export class MathematicsService {

  calc_total_HT(quantity: number, unitPrice: number): number {
    return quantity * unitPrice;
  }

  calc_discount(amountHT: number, discount: number): number {
    return amountHT * (discount / 100);
  }

  calc_net_HT(amountHT: number, discountAmount: number): number {
    return amountHT - discountAmount;
  }

  calc_TVA(netHT: number, tvaRate: number): number {
    return netHT * tvaRate;
  }

  calc_TTC(netHT: number, tvaAmount: number, timbre: number = 1): number {
    return netHT + tvaAmount + timbre;
  }

  calc_Facture_From_Details(details: any[]): {
    totalPriceHT: number;
    totalDiscount: number;
    totalPriceNet: number;
    totalTva: number;
    totalPriceTTC: number;
    timbreFiscal: number;
  } {
    let totalHT = 0;
    let totalRemise = 0;
    let totalNet = 0;
    let totalTVA = 0;
    const timbre = 1;

    for (const item of details) {
      const ht = this.calc_total_HT(item.quantity, item.unitPrice);
      const remise = this.calc_discount(ht, item.discount);
      const htNet = this.calc_net_HT(ht, remise);
      const tva = this.calc_TVA(htNet, item.tva);

      totalHT += ht;
      totalRemise += remise;
      totalNet += htNet;
      totalTVA += tva;
    }

    const totalTTC = this.calc_TTC(totalNet, totalTVA, timbre);

    return {
      totalPriceHT: parseFloat(totalHT.toFixed(3)),
      totalDiscount: parseFloat(totalRemise.toFixed(3)),
      totalPriceNet: parseFloat(totalNet.toFixed(3)),
      totalTva: parseFloat(totalTVA.toFixed(3)),
      timbreFiscal: parseFloat(timbre.toFixed(3)),
      totalPriceTTC: parseFloat(totalTTC.toFixed(3)),


    };
  }
}
