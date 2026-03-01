import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

// Composants partagés (avec chemins relatifs)
import { FilterFormComponent } from '../../shared/shared/shared-element/Form-Groupe/filter-form/filter-form.component';
import { TabsComponent } from '../../shared/shared/shared-element/tabs/tabs.component';
import { FilePreviewComponent } from '../../shared/shared/components/file-preview/file-preview.component';

// Interfaces / modèles (avec chemins relatifs)
import { DynamicField } from '../../shared/shared/interface/filed-form';
import { TableHeader } from '../../shared/shared/interface/tabs-header.interface';

// Services (avec chemins relatifs)
import { RequestsService } from '../../shared/shared/services/requests.service';
import { PrintService } from '../../shared/shared/services/print.service';
@Component({
  selector: 'app-facture-client',
  standalone: true,
  imports: [FilterFormComponent, TabsComponent],
  
  templateUrl: './facture-client.component.html',
  styleUrl: './facture-client.component.scss'
})
export class FactureClientComponent {

  public open = false;

  public errorMsg: any = '';

  public formFilter = {};

  public itemSelected  : any = {};

  public routeAddData = 'vente/facture-client/create-facture-client';

  public apiEndpoint: string = 'facture-client/fetch_all?page=';



  public headers: TableHeader[] = [
    {
      name: 'Facture n °',
      field: 'numFacture',
      type: 'text',
      sortable: true,
      width: '20%'
    },
    {
      name: 'REF',
      field: 'referance',
      type: 'text',
      sortable: true,
      width: '20%'
    },
    {
      name: 'Client',
      field: 'client.firstName + " " + client.lastName',
      type: 'text',
      width: '20%'
    },
    {
      name: 'Tél Client',
      field: 'client.phone',
      type: 'text',
      width: '20%'
    },
    {
      name: 'Prix Total',
      field: 'totalPriceTTC',
      type: 'text',
      width: '20%'
    },
    {
      name: 'Actions',
      field: '',
      width: '20%',
      type: 'button',
      actions: [
        {
          label: 'Modfier',
          icon: 'bx bx-edit',
          class: 'btn btn-outline-success  tabs',
          condition: 'true',
          routerLink: '/user/vente/update-facture-client/:id'
        },

        {
          label: 'Afficher',
           icon: 'bx bx-show',
          class: 'btn btn-outline-primary  tabs',
          condition: 'item.attechement',
        },
        {
          label: 'Imprimer Facture',
           icon: 'bx bx-printer',
          class: 'btn btn-outline-primary  tabs',
           condition:'true',
        //  routerLink: '/user/vente/print-facture-client/:id'
        },

      ]
    }
  ];

  public fields: DynamicField[] = [
    {
      name: 'numFacture',
      type: 'number',
      class: 'col-md-3 mt-2',
      placeholder: 'Facture n °',
      icon: 'bx bx-receipt'
    },
    {
      name: 'referance',
      type: 'text',
      class: 'col-md-3 mt-2',
      placeholder: 'Ref',
      icon: 'bx bx-hash'
    },
    {
      name: 'totalPrice',
      type: 'number',
      class: 'col-md-3 mt-2',
      placeholder: 'Prix Total',
      icon: 'bx bx-money'
    },
    {
      name: 'phone',
      type: 'number',
      class: 'col-md-3 mt-2',
      placeholder: 'Tél fournnisseur',
      icon: 'bx bx-phone'
    },
  ];

  constructor(
    private requestService: RequestsService,
    private printService: PrintService,
        private dialog: MatDialog,
        private router : Router
  ) {
    
  }
  ngOnInit(): void {
    this.initData();
  }
  initData() {
    this.open = false;
    this.requestService
      .get('contact-type')
      .subscribe(
        (data) => {

          this.open = true;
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

  onFilterChanged(values: any) {
    this.formFilter = values;
  }

  onItemSelected(values: any) {

    this.itemSelected = values;
    if(this.itemSelected.label === "Afficher"){
    this.openFilePreview(this.itemSelected.item.attechement)
    }
    if(this.itemSelected.label === "Imprimer Facture"){
        this.printService.printInvoice(this.itemSelected.item.id);
    }
  }

  

  openFilePreview(currentAttachment:string) {
    if (currentAttachment) {
      this.dialog.open(FilePreviewComponent, {
        width: '80%',
        height: '90%',
        data: { filePath:currentAttachment }
      });
    }
  }

}