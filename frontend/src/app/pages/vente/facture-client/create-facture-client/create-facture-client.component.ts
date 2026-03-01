import { Component, OnInit, ViewChild } from '@angular/core';
import { DynamicField } from '../../../shared/shared/interface/filed-form';
import { FormsComponent } from '../../../shared/shared/shared-element/Form-Groupe/forms/forms.component';
import { SingleSelectSearchComponent } from "../../../shared/shared/shared-element/single-select-search/single-select-search.component";
import { BoxImgComponent } from "../../../shared/shared/shared-element/box-img/box-img.component";
import { Router, RouterModule } from '@angular/router';
import { RequestsService } from '../../../shared//shared/services/requests.service';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DetailFactureClientComponent } from '../detail-facture-client/detail-facture-client.component';

@Component({
  selector: 'app-create-facture-client',
  standalone: true,
  imports: [FormsComponent, CommonModule, RouterModule,SingleSelectSearchComponent, ReactiveFormsModule, FormsModule, DetailFactureClientComponent, RouterModule],

  templateUrl: './create-facture-client.component.html',
  styleUrl: './create-facture-client.component.scss'
})
export class CreateFactureClientComponent implements OnInit {

  @ViewChild('myForm') formComponent!: FormsComponent;
  @ViewChild('attachmentForm') attachmentForm!: FormsComponent;
  @ViewChild('detailsComp') detailsComp!: DetailFactureClientComponent;
  @ViewChild(SingleSelectSearchComponent) singleSelectSearch!: SingleSelectSearchComponent;


  public currentYear: number = new Date().getFullYear();

  public products =[]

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
      value: new Date().toISOString().split('T')[0],
      validators: [{ type: 'required', message: 'La date est obligatoire.' }]
    },

    {
      name: 'attachment',
      label: 'Pièce jointe',
      type: 'file',
      class: 'col-md-12 mt-3',
      extension: ['jpg', 'jpeg', 'png', 'pdf'],
      validators: [
        { type: 'extension', value: ['jpg', 'jpeg', 'png', 'pdf'], message: 'Format non valide' },
        { type: 'fileSize', value: 2 * 1024 * 1024, message: 'Fichier trop volumineux' }
      ]
    },

  ];



  constructor(
    private requestService: RequestsService,
    private router: Router
  ) {
  }

  ngOnInit(): void {
    this.fetchClient();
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



  updateFormValidity() {
    this.isFormValid =
      this.formComponent?.getValid?.() &&
      this.attachmentForm?.getValid?.() &&
      this.detailsComp?.getValid?.()
  }


  markAllFormsAsTouched() {
 
    if (this.formComponent) {
      this.formComponent.markAllFieldsAsTouched();
    }
    if (this.attachmentForm) {
      this.attachmentForm.markAllFieldsAsTouched();
    }
    if (this.singleSelectSearch) {
      this.singleSelectSearch.markAsTouched();
    }
    if (this.detailsComp) {
      this.detailsComp.markAllFieldsAsTouched();
    }
  }

  submitChildForm() {
    this.updateFormValidity();

    if (!this.isFormValid || !this.clientId  ) {
      this.markAllFormsAsTouched();
      return;
    }


    this.submitInvoice()
    this.open = false;


    const allValues = {
      ...this.formComponent.getValues(),
      ...this.attachmentForm.getValues(),
      clientId: this.clientId,
      ...this.invoiceDetails,
    };

    delete allValues.code;
    const formData = new FormData();

    for (const key in allValues) {
      const value = allValues[key];

      if (value !== undefined && value !== null) {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value); 
        }
      }
    }


    const attachmentValue = this.attachmentForm.getValues();
    if (attachmentValue) {
      formData.append('attachment', attachmentValue.attachment);
    }

    this.requestService.post('facture-client', formData).subscribe(
      (data) => {
        this.router.navigateByUrl("/user/vente/facture-client");
        this.open = true;
      },
      (error) => {
        this.errorMsg = error?.error?.message || "Quelque chose ne va pas, réessayez !";
        setTimeout(() => {
          this.errorMsg = null;
        }, 5000);
        this.populatValue(allValues);
        this.open = true;
      }
    );
  }

  populatValue(clientData: {}) {

    this.fields = this.fields.map(field => ({
      ...field,
      value: clientData[field.name as keyof typeof clientData] ?? ''
    }));
  }

  handleFormStatus(data: { values: any; valid: boolean }) {
    this.formValues = data.values;
    this.isFormValid = data.valid;
  }

  receiveMessage($event: any) {
    this.clientId = $event;
  }


  fetchLastId() {
    this.open = false;
    this.requestService
      .get('facture-client/last_id').subscribe(
        (response: any) => {
          this.fields = this.fields.map(field => {
            if (field.name === 'numFacture') {
              return {
                ...field,
                value: response.data
              };
            }
            return field;
          });
    this.fetchProduct();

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
    this.requestService
      .get('client').subscribe(
        (response: any) => {
          this.clients = response.data.map((fournisseur: any) => ({
            ...fournisseur,
            name: fournisseur.lastName ? `${fournisseur.firstName} ${fournisseur.lastName}` : fournisseur.firstName
          }));

          this.fetchLastId();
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
 


}
