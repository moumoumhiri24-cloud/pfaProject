import { Component, OnInit, Input, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CoreService } from '../../core/core.service';
import { RequestsService } from '../../services/requests.service';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { RxReactiveFormsModule } from '@rxweb/reactive-form-validators';
import { TableHeader } from '../../interface/tabs-header.interface';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, RxReactiveFormsModule],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss'
})
export class TabsComponent implements OnInit {
  placeholderImage = '/assets/img/avatars/local-brand.png'; 

  // Add input for headers
  @Input() headers: TableHeader[] = [];

  // Routes new add data 
  @Input() routeAddData: string = '';

  // Add input for API endpoint
  @Input() apiEndpoint: string = '';
  @Input() apiEndpointDelete: string = '';

  // Add input for formFilter
  @Input() dataToFiltred: object = {};

  @Output() itemSelected = new EventEmitter<any>();
  


  errorMsg: any;
  open = false;
  data: any = [];
  pageNumber: number = 1;
  pagination: any;
  idSelected!: string;
  selectedInfo: any;
  isFiltering = false;

  constructor(
    private requestService: RequestsService,
    private coreService: CoreService,
    private router : Router
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataToFiltred'] && !changes['dataToFiltred'].firstChange) {
      this.initInfo();
    }
  }

  ngOnInit(): void {
    this.initInfo()
  }
  navigateToAddData() {
    this.router.navigateByUrl(this.routeAddData);
  }

getNestedProperty(obj: any, path: string): any {

  if (!obj || !path) return '*****';

  try {
    // Match words that look like paths (e.g. fournisseur.firstName)
    const transformed = path.replace(/\b([a-zA-Z_][\w\.]*)\b/g, match => {
      // Avoid adding `obj.` to literals like 'true', 'null', 'undefined', numbers, and quoted strings
      if (
        match === 'true' || match === 'false' || match === 'null' || match === 'undefined' ||
        /^[0-9]+(\.[0-9]+)?$/.test(match) ||  // number
        /^['"].*['"]$/.test(match)           // string literal
      ) {
        return match;
      }

      return `obj.${match}`;
    });

    const result = Function('obj', `"use strict"; return (${transformed})`)(obj);

    return result !== undefined && result !== null && result !== '' ? result : '*****';
  } catch (e) {
    console.error("Error evaluating expression:", e);
    return '*****';
  }
}


  evaluateCondition(condition: any, item: any): boolean {
    try {

      return new Function('item', `return ${condition};`)(item);
    } catch (e) {
      console.error('Error evaluating condition:', e);
      return false;  
    }
  }
  
  selectItem(item: any,label:string) {
    const itemSelected = {item , label}
    this.itemSelected.emit(itemSelected);
  }

  initInfo() {
    this.open = false;
    this.requestService
      .post(`${this.apiEndpoint}${this.pageNumber}`, this.dataToFiltred)
      .subscribe(
        (data) => {
          this.data = data.data.data;
          for (let item of this.data) {
            if (item.img_uri) {
              this.loadImage(item.img_uri, item);
            } else {
              item['img_uri'] = null;
            }
          }
          this.pagination = data.data.pagination;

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
          this.open = true
        }
      );
  }



  setId(id: string) {
    this.idSelected = id;
  }

  deleteData(id: string) {
    this.open = false;
    this.requestService
      .delete(`${this.apiEndpointDelete}${id}` )
      .subscribe(
        (data) => {
          this.idSelected = "";
          this.coreService.openSnackBar('La suppression effectuée avec succès');
          this.initInfo();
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
          this.open = true
        }
      );
  }


  loadImage(fileName: string, brand: any) {
    this.requestService.getFile('auth/getFile/' + fileName).subscribe(
      (blob: Blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          brand['img_uri'] = reader.result as string;
        };
        reader.readAsDataURL(blob);
      },
      (error) => {
        brand['img_uri'] = this.placeholderImage;
      }
    );
  }


  setPage(page: number) {
    this.pageNumber = page;
    this.initInfo();
  }

}
