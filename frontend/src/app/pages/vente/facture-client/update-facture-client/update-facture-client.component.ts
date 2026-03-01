import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { DynamicField } from '../../../shared/shared/interface/filed-form';
import { FormsComponent } from '../../../shared/shared/shared-element/Form-Groupe/forms/forms.component';
import { SingleSelectSearchComponent } from "../../../shared/shared/shared-element/single-select-search/single-select-search.component";
import { BoxImgComponent } from "../../../shared//shared/shared-element/box-img/box-img.component";
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { RequestsService } from '../../../shared/shared/services/requests.service';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DetailFactureClientComponent } from '../detail-facture-client/detail-facture-client.component';
import { MatDialog } from '@angular/material/dialog';
import { FilePreviewComponent } from '../../../shared/shared/components/file-preview/file-preview.component';

@Component({
  selector: 'app-update-facture-client',
  standalone: true,
  imports: [FormsComponent, CommonModule,  RouterModule, SingleSelectSearchComponent, ReactiveFormsModule, FormsModule, DetailFactureClientComponent],
  templateUrl: './update-facture-client.component.html',
  styleUrl: './update-facture-client.component.scss'
})
export class UpdateFactureClientComponent implements OnInit {

  @ViewChild('myForm') formComponent!: FormsComponent;
  @ViewChild('detailsComp') detailsComp!: DetailFactureClientComponent;
  @ViewChild(SingleSelectSearchComponent) singleSelectSearch!: SingleSelectSearchComponent;
  @ViewChild('fileInput') fileInput!: ElementRef;

  public currentYear: number = new Date().getFullYear();
  public products = [];
  public factureNumber: string = '00000';
  public showDetails = false;
  public invoiceDetails: any;
  public open = false;
  public errorMsg: any = '';
  public allFiles: any[] = [];
  public oldFiles: any[] = [];
  public img_uri: any[] = [];
  public isFormValid = false;
  public formValues: any = {};
  public placeholder = "Sélectionné client";
  public clients: any[] = [];
  public clientId: any;
  public unityQuantity: any;
  public idSnapShot: string = '';
  public currentAttachment: any = '';

  public fields: DynamicField[] = [

    {
      name: 'numFacture',
      label: 'NumFacture',
      type: 'text',
      class: 'col-md-2 mt-3',
      disabled: true,
      placeholder: 'ex: ABC123',

    },
    {
      name: 'referance',
      label: 'referance',
      type: 'text',
      class: 'col-md-2 mt-3',
      placeholder: '#FACT',
      disabled: false,
      validators: [
        { type: 'required', message: 'La référance est obligatoire.' },
        { type: 'pattern', value: '^[A-Za-z0-9]+$', message: 'Pas d\'espaces ou caractères spéciaux.' }
      ]
    },

    {
      name: 'date',
      label: 'Date',
      type: 'date',
      class: 'col-md-8 mt-3',
      validators: [{ type: 'required', message: 'La date est obligatoire.' }]
    },



  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private requestService: RequestsService,
    private dialog: MatDialog
  ) {

  }

  ngOnInit(): void {
    this.idSnapShot = this.route.snapshot.params['id'];
    this.fetchClient();
    this.fetchInvoice();
  }



  openFilePreview() {
    if (this.currentAttachment) {
      this.dialog.open(FilePreviewComponent, {
        width: '80%',
        height: '90%',
        data: { filePath: this.currentAttachment }
      });
    }
  }

  removeAttachment() {
    if (!this.currentAttachment) return;

    this.open = false;
    this.requestService.get(`facture-client/delete_file/${this.idSnapShot}/${this.currentAttachment}`).subscribe({
      next: (response: any) => {
        this.currentAttachment = null;
        this.open = true;
      },
      error: (error) => {
        this.errorMsg = error?.error?.message || "Failed to remove attachment";
        setTimeout(() => {
          this.errorMsg = null;
        }, 5000);
        this.open = true;
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        this.errorMsg = 'Le fichier est trop volumineux. Taille maximale: 2MB';
        return;
      }

      const allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png'];
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();

      if (!allowedTypes.includes(fileExtension)) {
        this.errorMsg = 'Format de fichier non supporté. Formats acceptés: PDF, JPG, JPEG, PNG';
        return;
      }
     const formData = new FormData();
    formData.append('attachment', file);

    this.open = false;
    this.requestService.post(`facture-client/update-attachment/${this.idSnapShot}`, formData).subscribe({
      next: (response: any) => {
        this.currentAttachment = response.data.attechement;
        this.open = true;
      },
      error: (error) => {
        this.errorMsg = error?.error?.message || "Failed to update attachment";
        setTimeout(() => {
          this.errorMsg = null;
        }, 5000);
        this.open = true;
      }
    });

      this.allFiles = [file];
      this.currentAttachment = URL.createObjectURL(file);
    }
  }

  handleFormStatus(event: any) {
    this.updateFormValidity();
  }

  fetchInvoice() {
    this.open = false;
    this.requestService.get(`facture-client/${this.idSnapShot}`).subscribe(
      (response: any) => {
        this.clientId = response.data.clientId;
        this.currentAttachment = response.data.attechement;
        this.factureNumber = response.data.numFacture;

        this.populatValue(response.data);
        console.log("🚀 ~ UpdateFactureClientComponent ~ fetchInvoice ~ response.data:", response.data)

        if (response.data.details.length > 0) {
          this.showDetails = true;
          const {
            totalPriceHT,
            totalDiscount,
            totalTva,
            timbreFiscal,
            totalPriceTTC,
            details,
          } = response.data;

          const subtotal = parseFloat(totalPriceHT.toFixed(3));
          const discount = parseFloat(totalDiscount.toFixed(3));
          const totalHT = parseFloat(totalPriceHT.toFixed(3));
          const tax = parseFloat(totalTva.toFixed(3));
          const timbre = parseFloat(timbreFiscal.toFixed(3));
          const totalTTC = parseFloat(totalPriceTTC.toFixed(3));

          this.invoiceDetails = {
            details: details,
            totals: {
              subtotal: subtotal,
              totalDiscount: discount,
              netCommercial: subtotal - discount,
              totalHT: totalHT,
              tax: tax,
              timbreFiscal: timbre,
              totalTTC: totalTTC
            }
          };
        }
        this.fetchProduct()
      },
      (error: any) => {
        this.errorMsg = error?.error?.message || "Quelque chose ne va pas, réessayez !";
        setTimeout(() => {
          this.errorMsg = null;
        }, 5000);
        this.open = true;
      }
    );
  }
  fetchProduct() {
    this.open = false;
    this.requestService
      .get('product/init_all').subscribe(
        (response: any) => {
          this.products = response.data.products;
          this.unityQuantity = response.data.unityQuantity;
          this.open = true
        },
        (error) => {
          if (error.error) {
            this.errorMsg = error.error.message;
          } else {
            this.errorMsg = "Quelque chose ne va pas, réessayez !";
          }
          setTimeout(() => {
            this.errorMsg = null;
          }, 5000);
          this.open = true;
        }
      );
  }

  fetchClient() {
    this.open = false;
    this.requestService.get('client').subscribe(
      (response: any) => {
        this.clients = response.data.map((client: any) => ({
          ...client,
          name: client.lastName ? `${client.firstName} ${client.lastName}` : client.firstName
        }));
      },
      (error: any) => {
        this.errorMsg = error?.error?.message || "Quelque chose ne va pas, réessayez !";
        setTimeout(() => {
          this.errorMsg = null;
        }, 5000);
        this.open = true;
      }
    );
  }

  updateFormValidity() {
    this.isFormValid =
      this.formComponent?.getValid?.() &&
      this.detailsComp?.getValid?.();
  }

  markAllFormsAsTouched() {
    if (this.formComponent?.filterForm) {
      Object.keys(this.formComponent.filterForm.controls).forEach(key => {
        const control = this.formComponent.filterForm.get(key);
        control?.markAsTouched();
      });
    }

    if (this.detailsComp?.invoiceForm) {
      Object.keys(this.detailsComp.invoiceForm.controls).forEach(key => {
        const control = this.detailsComp.invoiceForm.get(key);
        control?.markAsTouched();
      });
    }
  }

  submitChildForm() {

    this.updateFormValidity();

    if (!this.isFormValid || !this.clientId) {
      this.markAllFormsAsTouched();
      return;
    }
    this.submitInvoice();
    this.open = false;
    const allValues = {
      ...this.formComponent.getValues(),
      clientId: this.clientId,
      ...this.invoiceDetails,
    };

    delete allValues.code;

    this.requestService.patch(`facture-client/${this.idSnapShot}`, allValues).subscribe(
      (data: any) => {
        this.router.navigateByUrl("/user/vente/facture-client");
        this.open = true;
      },
      (error: any) => {
        this.errorMsg = error?.error?.message || "Quelque chose ne va pas, réessayez !";
        setTimeout(() => {
          this.errorMsg = null;
        }, 5000);
        this.populatValue(allValues);
        this.open = true;
      }
    );
  }
  submitInvoice() {
    if (this.detailsComp) {
      const data = this.detailsComp.getFormValue();
      if (data) {
        this.invoiceDetails = data;
        console.log('✅ Invoice Data:', this.invoiceDetails);
      } else {
        console.warn('⚠️ Invoice form is invalid');
      }
    }
  }

  populatValue(values: any) {
    this.fields = this.fields.map(field => {
      if (values[field.name]) {
        return { ...field, value: values[field.name] };
      }
      return field;
    });
  }

  receiveMessage($event: any) {
    this.clientId = $event;
  }
}
