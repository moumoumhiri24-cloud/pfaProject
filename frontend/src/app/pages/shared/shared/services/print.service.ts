import { Injectable } from '@angular/core';
import { RequestsService } from './requests.service';
import { DomSanitizer } from '@angular/platform-browser';

interface InvoiceItem {
  product?: {
    name: string;
  };
  unitPrice: number;
  quantity: number;
  discount: number;
  tva: number;
  totalPriceHT: number;
}

interface CompanyConfig {
  matriculeFiscal: string;
  adresse: string;
  phone: string;
  fax: string;
  email: string;
  banque: string;
  numCompte: string;
  logo_url: string;
  img_uri?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PrintService {
  private companyConfig: CompanyConfig | null = null;

  constructor(
    private requestService: RequestsService,
    private sanitizer: DomSanitizer
  ) {
    this.loadCompanyConfig();
  }

  private loadCompanyConfig() {
    this.requestService.get('config-general').subscribe(
      (response: any) => {
        if (response?.data) {
          this.companyConfig = response.data;
          if (this.companyConfig?.logo_url) {
            this.loadCompanyLogo();
          }
        }
      },
      (error) => {
        console.error('Error loading company config:', error);
      }
    );
  }

  private loadCompanyLogo() {
    if (!this.companyConfig?.logo_url) return;
    
    this.requestService.getFile('auth/getFile/' + this.companyConfig.logo_url).subscribe(
      (blob: Blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (this.companyConfig) {
            this.companyConfig.img_uri = reader.result as string;
          }
        };
        reader.readAsDataURL(blob);
      },
      (error) => {
        console.error('Error loading company logo:', error);
      }
    );
  }

  printInvoice(invoiceId: string) {
    this.requestService.get(`facture-client/${invoiceId}`).subscribe(
      (response: any) => {
        const data = response.data;
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          console.error('Popup blocked. Please allow popups for this site.');
          return;
        }

        const invoice = data;
        const client = data.client;
        const details = data.details || [];
        
        const {
          totalPriceHT,
          totalDiscount,
          totalTva,
          timbreFiscal,
          totalPriceTTC,
        } = data;

        const subtotal = parseFloat(totalPriceHT.toFixed(3));
        const discount = parseFloat(totalDiscount.toFixed(3));
        const totalHT = parseFloat(totalPriceHT.toFixed(3));
        const tax = parseFloat(totalTva.toFixed(3));
        const timbre = parseFloat(timbreFiscal.toFixed(3));
        const totalTTC = parseFloat(totalPriceTTC.toFixed(3));

        const printContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Facture ${invoice.numFacture}</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
              
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }

              body {
                font-family: 'Poppins', sans-serif;
                margin: 0;
                padding: 40px;
                background: #f8f9fa;
                color: #2c3e50;
                line-height: 1.6;
              }

              .invoice-container {
                max-width: 1000px;
                margin: 0 auto;
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.05);
              }

              .invoice-header {
                display: flex;
                justify-content: space-between;
                margin-bottom: 40px;
                padding-bottom: 20px;
                border-bottom: 2px solid #f0f0f0;
              }

              .company-info {
                color: #34495e;
                display: flex;
                align-items: flex-start;
                gap: 20px;
              }

              .company-logo {
                max-width: 150px;
                max-height: 100px;
                object-fit: contain;
              }

              .company-details {
                flex: 1;
              }

              .company-info strong {
                font-size: 1.2em;
                color: #2c3e50;
                display: block;
                margin-bottom: 5px;
              }

              .company-info p {
                margin: 2px 0;
                font-size: 0.9em;
              }

              .invoice-title {
                text-align: right;
              }

              .invoice-title h1 {
                font-size: 2.5em;
                color: #3498db;
                margin: 0;
                font-weight: 700;
              }

              .invoice-info {
                display: flex;
                justify-content: space-between;
                margin-bottom: 40px;
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
              }

              .client-info {
                color: #34495e;
              }

              .client-info strong {
                color: #2c3e50;
                font-size: 1.1em;
              }

              .invoice-details table {
                width: 100%;
                border-collapse: collapse;
              }

              .invoice-details td {
                padding: 8px 15px;
                color: #34495e;
              }

              .invoice-details td:first-child {
                font-weight: 500;
                color: #2c3e50;
              }

              .facture-table {
                width: 100%;
                border-collapse: collapse;
                margin: 30px 0;
                background: white;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 0 10px rgba(0,0,0,0.05);
              }

              .facture-table th {
                background: #3498db;
                color: white;
                padding: 15px;
                text-align: left;
                font-weight: 500;
              }

              .facture-table td {
                padding: 12px 15px;
                border-bottom: 1px solid #f0f0f0;
                color: #34495e;
              }

              .facture-table tr:last-child td {
                border-bottom: none;
              }

              .facture-table tr:hover td {
                background: #f8f9fa;
              }

              .totals-section {
                width: 100%;
                max-width: 400px;
                margin-left: auto;
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
              }

              .totals-section table {
                width: 100%;
                border-collapse: collapse;
              }

              .totals-section td {
                padding: 10px;
                color: #34495e;
              }

              .totals-section td:first-child {
                font-weight: 500;
                color: #2c3e50;
              }

              .highlight {
                background: #e8f4fc;
                font-weight: 600;
                color: #2980b9;
              }

              .highlight-total {
                background: #3498db;
                color: white;
                font-size: 1.1em;
                font-weight: 600;
              }

              .highlight-total td {
                color: white;
              }

              .footer {
                margin-top: 40px;
                text-align: center;
                color: #7f8c8d;
                font-size: 0.9em;
                padding-top: 20px;
                border-top: 1px solid #f0f0f0;
              }

              @media print {
                body {
                  background: white;
                  padding: 0;
                }

                .invoice-container {
                  box-shadow: none;
                  padding: 20px;
                }

                .invoice-title h1 {
                  color: #2c3e50;
                }

                .facture-table th {
                  background: #f8f9fa !important;
                  color: #2c3e50 !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight {
                  background: #f8f9fa !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight-total {
                  background: #f8f9fa !important;
                  color: #2c3e50 !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight-total td {
                  color: #2c3e50 !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="invoice-container">
              <div class="invoice-header">
                <div class="company-info">
                  ${this.companyConfig?.img_uri ? `<img src="${this.companyConfig.img_uri}" alt="Company Logo" class="company-logo">` : ''}
                  <div class="company-details">
                    <strong>${this.companyConfig?.adresse || 'Mon Entreprise'}</strong>
                    <p>Matricule Fiscal: ${this.companyConfig?.matriculeFiscal || 'N/A'}</p>
                    <p>${this.companyConfig?.adresse || '22, Avenue Voltaire'}</p>
                    <p>Téléphone: ${this.companyConfig?.phone || '+33 4 92 99 99 99'}</p>
                    <p>Fax: ${this.companyConfig?.fax || 'N/A'}</p>
                    <p>Email: ${this.companyConfig?.email || 'contact@entreprise.com'}</p>
                    <p>Banque: ${this.companyConfig?.banque || 'N/A'}</p>
                    <p>Compte: ${this.companyConfig?.numCompte || 'N/A'}</p>
                  </div>
                </div>
                <div class="invoice-title">
                  <h1>FACTURE</h1>
                </div>
              </div>

              <div class="invoice-info">
                <div class="client-info">
                  <strong>Client : ${client.firstName} ${client.lastName}</strong><br>
                  <strong>Matricule Fiscal : ${client.idNumber} </strong><br>
                </div>
                <div class="invoice-details">
                  <table>
                    <tr><td>Date :</td><td>${new Date(invoice.date).toLocaleDateString()}</td></tr>
                    <tr><td>Numéro de facture :</td><td>${invoice.numFacture}</td></tr>
                    <tr><td>Paiement :</td><td>30 jours</td></tr>
                    <tr><td>Référence :</td><td>${invoice.referance}</td></tr>
                  </table>
                </div>
              </div>

              <table class="facture-table">
                <thead>
                  <tr>
                    <th>NOM DU PRODUIT</th>
                    <th>P.U (HT)</th>
                    <th>QUANTITÉ</th>
                    <th>REMISE (%)</th>
                    <th>TVA (%)</th>
                    <th>TOTAL HORS TAXE</th>
                  </tr>
                </thead>
                <tbody>
                  ${details.map((item: InvoiceItem) => `
                    <tr>
                      <td>${item.product?.name}</td>
                      <td>${parseFloat(item.unitPrice.toString()).toFixed(3)}</td>
                      <td>${item.quantity} Pièce</td>
                      <td>${item.discount}</td>
                      <td>${(item.tva * 100).toFixed(0)}</td>
                      <td>${parseFloat(item.totalPriceHT.toString()).toFixed(3)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <div class="totals-section">
                <table>
                  <tr>
                    <td>SOUS-TOTAL HT</td>
                    <td>${subtotal.toFixed(3)} TND</td>
                  </tr>
                  <tr>
                    <td>TOTAL REMISE</td>
                    <td>${discount.toFixed(3)} TND</td>
                  </tr>
                  <tr class="highlight">
                    <td>NET COMMERCIALE</td>
                    <td><strong>${(subtotal - discount).toFixed(3)} TND</strong></td>
                  </tr>
                  <tr>
                    <td>TVA</td>
                    <td>${tax.toFixed(3)} TND</td>
                  </tr>
                  <tr>
                    <td>TIMBRE FISCAL</td>
                    <td>${timbre.toFixed(3)} TND</td>
                  </tr>
                  <tr class="highlight-total">
                    <td>TOTAL TTC</td>
                    <td><strong>${totalTTC.toFixed(3)} TND</strong></td>
                  </tr>
                </table>
              </div>

              <div class="footer">
                <p>Merci de votre confiance !</p>
                <p>Pour toute question concernant cette facture, veuillez nous contacter.</p>
              </div>
            </div>
          </body>
          </html>
        `;

        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = function() {
          printWindow.print();
          // Close the window after printing
          setTimeout(() => {
            printWindow.close();
          }, 1000);
        };
      },
      (error: any) => {
        console.error('Error fetching invoice:', error);
      }
    );
  }

  printDevis(devisId: string) {
    this.requestService.get(`devis-client/${devisId}`).subscribe(
      (response: any) => {
        const data = response.data;
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          console.error('Popup blocked. Please allow popups for this site.');
          return;
        }

        const devis = data;
        const client = data.client;
        const details = data.details || [];
        
        const {
          totalPriceHT,
          totalDiscount,
          totalTva,
          timbreFiscal,
          totalPriceTTC,
        } = data;

        const subtotal = parseFloat(totalPriceHT.toFixed(3));
        const discount = parseFloat(totalDiscount.toFixed(3));
        const totalHT = parseFloat(totalPriceHT.toFixed(3));
        const tax = parseFloat(totalTva.toFixed(3));
        const timbre = parseFloat(timbreFiscal.toFixed(3));
        const totalTTC = parseFloat(totalPriceTTC.toFixed(3));

        const printContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Devis ${devis.numDevis}</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
              
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }

              body {
                font-family: 'Poppins', sans-serif;
                margin: 0;
                padding: 40px;
                background: #f8f9fa;
                color: #2c3e50;
                line-height: 1.6;
              }

              .invoice-container {
                max-width: 1000px;
                margin: 0 auto;
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.05);
              }

              .invoice-header {
                display: flex;
                justify-content: space-between;
                margin-bottom: 40px;
                padding-bottom: 20px;
                border-bottom: 2px solid #f0f0f0;
              }

              .company-info {
                color: #34495e;
                display: flex;
                align-items: flex-start;
                gap: 20px;
              }

              .company-logo {
                max-width: 150px;
                max-height: 100px;
                object-fit: contain;
              }

              .company-details {
                flex: 1;
              }

              .company-info strong {
                font-size: 1.2em;
                color: #2c3e50;
                display: block;
                margin-bottom: 5px;
              }

              .company-info p {
                margin: 2px 0;
                font-size: 0.9em;
              }

              .invoice-title {
                text-align: right;
              }

              .invoice-title h1 {
                font-size: 2.5em;
                color: #3498db;
                margin: 0;
                font-weight: 700;
              }

              .invoice-info {
                display: flex;
                justify-content: space-between;
                margin-bottom: 40px;
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
              }

              .client-info {
                color: #34495e;
              }

              .client-info strong {
                color: #2c3e50;
                font-size: 1.1em;
              }

              .invoice-details table {
                width: 100%;
                border-collapse: collapse;
              }

              .invoice-details td {
                padding: 8px 15px;
                color: #34495e;
              }

              .invoice-details td:first-child {
                font-weight: 500;
                color: #2c3e50;
              }

              .facture-table {
                width: 100%;
                border-collapse: collapse;
                margin: 30px 0;
                background: white;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 0 10px rgba(0,0,0,0.05);
              }

              .facture-table th {
                background: #3498db;
                color: white;
                padding: 15px;
                text-align: left;
                font-weight: 500;
              }

              .facture-table td {
                padding: 12px 15px;
                border-bottom: 1px solid #f0f0f0;
                color: #34495e;
              }

              .facture-table tr:last-child td {
                border-bottom: none;
              }

              .facture-table tr:hover td {
                background: #f8f9fa;
              }

              .totals-section {
                width: 100%;
                max-width: 400px;
                margin-left: auto;
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
              }

              .totals-section table {
                width: 100%;
                border-collapse: collapse;
              }

              .totals-section td {
                padding: 10px;
                color: #34495e;
              }

              .totals-section td:first-child {
                font-weight: 500;
                color: #2c3e50;
              }

              .highlight {
                background: #e8f4fc;
                font-weight: 600;
                color: #2980b9;
              }

              .highlight-total {
                background: #3498db;
                color: white;
                font-size: 1.1em;
                font-weight: 600;
              }

              .highlight-total td {
                color: white;
              }

              .footer {
                margin-top: 40px;
                text-align: center;
                color: #7f8c8d;
                font-size: 0.9em;
                padding-top: 20px;
                border-top: 1px solid #f0f0f0;
              }

              @media print {
                body {
                  background: white;
                  padding: 0;
                }

                .invoice-container {
                  box-shadow: none;
                  padding: 20px;
                }

                .invoice-title h1 {
                  color: #2c3e50;
                }

                .facture-table th {
                  background: #f8f9fa !important;
                  color: #2c3e50 !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight {
                  background: #f8f9fa !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight-total {
                  background: #f8f9fa !important;
                  color: #2c3e50 !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight-total td {
                  color: #2c3e50 !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="invoice-container">
              <div class="invoice-header">
                <div class="company-info">
                  <div class="company-details">
                    <strong>${this.companyConfig?.adresse || 'Mon Entreprise'}</strong>
                    <p>Matricule Fiscal: ${this.companyConfig?.matriculeFiscal || 'N/A'}</p>
                    <p>${this.companyConfig?.adresse || '22, Avenue Voltaire'}</p>
                    <p>Téléphone: ${this.companyConfig?.phone || '+33 4 92 99 99 99'}</p>
                    <p>Fax: ${this.companyConfig?.fax || 'N/A'}</p>
                    <p>Email: ${this.companyConfig?.email || 'contact@entreprise.com'}</p>
                    <p>Banque: ${this.companyConfig?.banque || 'N/A'}</p>
                    <p>Compte: ${this.companyConfig?.numCompte || 'N/A'}</p>
                  </div>
                </div>
                <div class="invoice-title">
                  <h1>DEVIS</h1>
                </div>
              </div>

              <div class="invoice-info">
                <div class="client-info">
                  <strong>Client : ${client.firstName} ${client.lastName}</strong><br>
                  <strong>Matricule Fiscal : ${client.idNumber} </strong><br>
                </div>
                <div class="invoice-details">
                  <table>
                    <tr><td>Date :</td><td>${new Date(devis.date).toLocaleDateString()}</td></tr>
                    <tr><td>Numéro de devis :</td><td>${devis.numDevis}</td></tr>
                    <tr><td>Référence :</td><td>${devis.referance}</td></tr>
                  </table>
                </div>
              </div>

              <table class="facture-table">
                <thead>
                  <tr>
                    <th>NOM DU PRODUIT</th>
                    <th>P.U (HT)</th>
                    <th>QUANTITÉ</th>
                    <th>REMISE (%)</th>
                    <th>TVA (%)</th>
                    <th>TOTAL HORS TAXE</th>
                  </tr>
                </thead>
                <tbody>
                  ${details.map((item: InvoiceItem) => `
                    <tr>
                      <td>${item.product?.name}</td>
                      <td>${parseFloat(item.unitPrice.toString()).toFixed(3)}</td>
                      <td>${item.quantity} Pièce</td>
                      <td>${item.discount}</td>
                      <td>${(item.tva * 100).toFixed(0)}</td>
                      <td>${parseFloat(item.totalPriceHT.toString()).toFixed(3)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <div class="totals-section">
                <table>
                  <tr>
                    <td>SOUS-TOTAL HT</td>
                    <td>${subtotal.toFixed(3)} TND</td>
                  </tr>
                  <tr>
                    <td>TOTAL REMISE</td>
                    <td>${discount.toFixed(3)} TND</td>
                  </tr>
                  <tr class="highlight">
                    <td>NET COMMERCIALE</td>
                    <td><strong>${(subtotal - discount).toFixed(3)} TND</strong></td>
                  </tr>
                  <tr>
                    <td>TVA</td>
                    <td>${tax.toFixed(3)} TND</td>
                  </tr>
                  <tr>
                    <td>TIMBRE FISCAL</td>
                    <td>${timbre.toFixed(3)} TND</td>
                  </tr>
                  <tr class="highlight-total">
                    <td>TOTAL TTC</td>
                    <td><strong>${totalTTC.toFixed(3)} TND</strong></td>
                  </tr>
                </table>
              </div>

              <div class="footer">
                <p>Merci de votre confiance !</p>
                <p>Pour toute question concernant ce devis, veuillez nous contacter.</p>
              </div>
            </div>
          </body>
          </html>
        `;

        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = function() {
          printWindow.print();
          // Close the window after printing
          setTimeout(() => {
            printWindow.close();
          }, 1000);
        };
      },
      (error: any) => {
        console.error('Error fetching devis:', error);
      }
    );
  }

  printBonLivraison(bonLivraisonId: string) {
    this.requestService.get(`bon-livraison-client/${bonLivraisonId}`).subscribe(
      (response: any) => {
        const data = response.data;
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          console.error('Popup blocked. Please allow popups for this site.');
          return;
        }

        const bonLivraison = data;
        const client = data.client;
        const details = data.details || [];
        
        const {
          totalPriceHT,
          totalDiscount,
          totalTva,
          timbreFiscal,
          totalPriceTTC,
        } = data;

        const subtotal = parseFloat(totalPriceHT.toFixed(3));
        const discount = parseFloat(totalDiscount.toFixed(3));
        const totalHT = parseFloat(totalPriceHT.toFixed(3));
        const tax = parseFloat(totalTva.toFixed(3));
        const timbre = parseFloat(timbreFiscal.toFixed(3));
        const totalTTC = parseFloat(totalPriceTTC.toFixed(3));

        const printContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Bon de Livraison ${bonLivraison.numBonLivraison}</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
              
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }

              body {
                font-family: 'Poppins', sans-serif;
                margin: 0;
                padding: 40px;
                background: #f8f9fa;
                color: #2c3e50;
                line-height: 1.6;
              }

              .invoice-container {
                max-width: 1000px;
                margin: 0 auto;
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.05);
              }

              .invoice-header {
                display: flex;
                justify-content: space-between;
                margin-bottom: 40px;
                padding-bottom: 20px;
                border-bottom: 2px solid #f0f0f0;
              }

              .company-info {
                color: #34495e;
                display: flex;
                align-items: flex-start;
                gap: 20px;
              }

              .company-logo {
                max-width: 150px;
                max-height: 100px;
                object-fit: contain;
              }

              .company-details {
                flex: 1;
              }

              .company-info strong {
                font-size: 1.2em;
                color: #2c3e50;
                display: block;
                margin-bottom: 5px;
              }

              .company-info p {
                margin: 2px 0;
                font-size: 0.9em;
              }

              .invoice-title {
                text-align: right;
              }

              .invoice-title h1 {
                font-size: 2.5em;
                color: #3498db;
                margin: 0;
                font-weight: 700;
              }

              .invoice-info {
                display: flex;
                justify-content: space-between;
                margin-bottom: 40px;
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
              }

              .client-info {
                color: #34495e;
              }

              .client-info strong {
                color: #2c3e50;
                font-size: 1.1em;
              }

              .invoice-details table {
                width: 100%;
                border-collapse: collapse;
              }

              .invoice-details td {
                padding: 8px 15px;
                color: #34495e;
              }

              .invoice-details td:first-child {
                font-weight: 500;
                color: #2c3e50;
              }

              .facture-table {
                width: 100%;
                border-collapse: collapse;
                margin: 30px 0;
                background: white;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 0 10px rgba(0,0,0,0.05);
              }

              .facture-table th {
                background: #3498db;
                color: white;
                padding: 15px;
                text-align: left;
                font-weight: 500;
              }

              .facture-table td {
                padding: 12px 15px;
                border-bottom: 1px solid #f0f0f0;
                color: #34495e;
              }

              .facture-table tr:last-child td {
                border-bottom: none;
              }

              .facture-table tr:hover td {
                background: #f8f9fa;
              }

              .totals-section {
                width: 100%;
                max-width: 400px;
                margin-left: auto;
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
              }

              .totals-section table {
                width: 100%;
                border-collapse: collapse;
              }

              .totals-section td {
                padding: 10px;
                color: #34495e;
              }

              .totals-section td:first-child {
                font-weight: 500;
                color: #2c3e50;
              }

              .highlight {
                background: #e8f4fc;
                font-weight: 600;
                color: #2980b9;
              }

              .highlight-total {
                background: #3498db;
                color: white;
                font-size: 1.1em;
                font-weight: 600;
              }

              .highlight-total td {
                color: white;
              }

              .footer {
                margin-top: 40px;
                text-align: center;
                color: #7f8c8d;
                font-size: 0.9em;
                padding-top: 20px;
                border-top: 1px solid #f0f0f0;
              }

              @media print {
                body {
                  background: white;
                  padding: 0;
                }

                .invoice-container {
                  box-shadow: none;
                  padding: 20px;
                }

                .invoice-title h1 {
                  color: #2c3e50;
                }

                .facture-table th {
                  background: #f8f9fa !important;
                  color: #2c3e50 !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight {
                  background: #f8f9fa !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight-total {
                  background: #f8f9fa !important;
                  color: #2c3e50 !important;
                  -webkit-print-color-adjust: exact;
                }

                .highlight-total td {
                  color: #2c3e50 !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="invoice-container">
              <div class="invoice-header">
                <div class="company-info">
                  ${this.companyConfig?.img_uri ? `<img src="${this.companyConfig.img_uri}" alt="Company Logo" class="company-logo">` : ''}
                  <div class="company-details">
                    <strong>${this.companyConfig?.adresse || 'Mon Entreprise'}</strong>
                    <p>Matricule Fiscal: ${this.companyConfig?.matriculeFiscal || 'N/A'}</p>
                    <p>${this.companyConfig?.adresse || '22, Avenue Voltaire'}</p>
                    <p>Téléphone: ${this.companyConfig?.phone || '+33 4 92 99 99 99'}</p>
                    <p>Fax: ${this.companyConfig?.fax || 'N/A'}</p>
                    <p>Email: ${this.companyConfig?.email || 'contact@entreprise.com'}</p>
                    <p>Banque: ${this.companyConfig?.banque || 'N/A'}</p>
                    <p>Compte: ${this.companyConfig?.numCompte || 'N/A'}</p>
                  </div>
                </div>
                <div class="invoice-title">
                  <h1>BON DE LIVRAISON</h1>
                </div>
              </div>

              <div class="invoice-info">
                <div class="client-info">
                  <strong>Client : ${client.firstName} ${client.lastName}</strong><br>
                  <strong>Matricule Fiscal : ${client.idNumber} </strong><br>
                </div>
                <div class="invoice-details">
                  <table>
                    <tr><td>Date :</td><td>${new Date(bonLivraison.date).toLocaleDateString()}</td></tr>
                    <tr><td>Numéro de bon de livraison :</td><td>${bonLivraison.numBonLivraison}</td></tr>
                    <tr><td>Référence :</td><td>${bonLivraison.referance}</td></tr>
                  </table>
                </div>
              </div>

              <table class="facture-table">
                <thead>
                  <tr>
                    <th>NOM DU PRODUIT</th>
                    <th>P.U (HT)</th>
                    <th>QUANTITÉ</th>
                    <th>REMISE (%)</th>
                    <th>TVA (%)</th>
                    <th>TOTAL HORS TAXE</th>
                  </tr>
                </thead>
                <tbody>
                  ${details.map((item: InvoiceItem) => `
                    <tr>
                      <td>${item.product?.name}</td>
                      <td>${parseFloat(item.unitPrice.toString()).toFixed(3)}</td>
                      <td>${item.quantity} Pièce</td>
                      <td>${item.discount}</td>
                      <td>${(item.tva * 100).toFixed(0)}</td>
                      <td>${parseFloat(item.totalPriceHT.toString()).toFixed(3)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <div class="totals-section">
                <table>
                  <tr>
                    <td>SOUS-TOTAL HT</td>
                    <td>${subtotal.toFixed(3)} TND</td>
                  </tr>
                  <tr>
                    <td>TOTAL REMISE</td>
                    <td>${discount.toFixed(3)} TND</td>
                  </tr>
                  <tr class="highlight">
                    <td>NET COMMERCIALE</td>
                    <td><strong>${(subtotal - discount).toFixed(3)} TND</strong></td>
                  </tr>
                  <tr>
                    <td>TVA</td>
                    <td>${tax.toFixed(3)} TND</td>
                  </tr>
                  <tr>
                    <td>TIMBRE FISCAL</td>
                    <td>${timbre.toFixed(3)} TND</td>
                  </tr>
                  <tr class="highlight-total">
                    <td>TOTAL TTC</td>
                    <td><strong>${totalTTC.toFixed(3)} TND</strong></td>
                  </tr>
                </table>
              </div>

              <div class="footer">
                <p>Merci de votre confiance !</p>
                <p>Pour toute question concernant ce bon de livraison, veuillez nous contacter.</p>
              </div>
            </div>
          </body>
          </html>
        `;

        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = function() {
          printWindow.print();
          // Close the window after printing
          setTimeout(() => {
            printWindow.close();
          }, 1000);
        };
      },
      (error: any) => {
        console.error('Error fetching bon de livraison:', error);
      }
    );
  }
} 