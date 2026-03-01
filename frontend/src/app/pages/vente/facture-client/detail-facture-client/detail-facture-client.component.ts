import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, FormArray, Validators, AbstractControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RequestsService } from '../../../shared/shared/services/requests.service';
import { CommonModule } from '@angular/common';
import { SingleSelectSearchComponent } from '../../../shared/shared/shared-element/single-select-search/single-select-search.component';

@Component({
  selector: 'app-detail-facture-client',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, SingleSelectSearchComponent],
  templateUrl: './detail-facture-client.component.html',
  styleUrl: './detail-facture-client.component.scss'
})
export class DetailFactureClientComponent implements OnInit {

  @Input() dataShared: any;
  @Input() fetchData: any;
  @Input() unityQuantity: any;

  public invoiceForm: FormGroup;

  public placeholder = "Sélectionné produit";

  public product: any[] = [];

  public open = false;

  public errorMsg: any = '';
  productsSelected: any = []
  allproducts: any[] = [];
  message: any;
  products: any = [];

  constructor(
    private fb: FormBuilder,
    private requestService: RequestsService,

  ) {
    this.invoiceForm = this.fb.group({
      details: this.fb.array([]),
    });
  }
  lengthFormArray() {
    return this.details.controls.length
  }

  ngOnInit(): void {
    this.fetchProduct()

  }

  get details(): FormArray {
    return this.invoiceForm.get('details') as FormArray;
  }


  addItem(): void {
    this.details.push(this.fb.group({
      productId: ['', Validators.required],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      quantity: [1, [Validators.required, Validators.min(1)]],
      discount: [0, [Validators.min(0)]],
      tva: [0, Validators.required]
    }));
  }

  removeItem(index: number): void {
    this.details.removeAt(index);
  }

  get totals() {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalHT = 0;
    let totalTVA = 0;

    this.details.controls.forEach(item => {
      const price = item.get('unitPrice')?.value || 0;
      const quantity = item.get('quantity')?.value || 0;
      const discount = item.get('discount')?.value || 0;
      const tvaRate = item.get('tva')?.value || 0;

      const total = price * quantity;
      const discountAmount = total * (discount / 100);
      const totalAfterDiscount = total - discountAmount;

      subtotal += total;
      totalDiscount += discountAmount;
      totalHT += totalAfterDiscount;
      totalTVA += totalAfterDiscount * tvaRate;
    });

    const timbreFiscal = 1;
    const totalTTC = totalHT + totalTVA + timbreFiscal;

    return {
      subtotal: parseFloat(subtotal.toFixed(3)),
      totalDiscount: parseFloat(totalDiscount.toFixed(3)),
      netCommercial: parseFloat(subtotal.toFixed(3)) - parseFloat(totalDiscount.toFixed(3)),

      totalHT: parseFloat(totalHT.toFixed(3)),
      tax: parseFloat(totalTVA.toFixed(3)),
      timbreFiscal: timbreFiscal.toFixed(3),
      totalTTC: parseFloat(totalTTC.toFixed(3))
    };
  }

  calculateLineTotal(item: AbstractControl): number {
    const unitPrice = item.get('unitPrice')?.value || 0;
    const quantity = item.get('quantity')?.value || 0;
    const discount = item.get('discount')?.value || 0;

    const total = unitPrice * quantity;
    const discountedTotal = total - (total * discount / 100);

    return parseFloat(discountedTotal.toFixed(3));
  }

  markAllFieldsAsTouched() {
    this.invoiceForm.markAllAsTouched();
    this.details.controls.forEach(control => {
      if (control instanceof FormGroup) {
        Object.keys(control.controls).forEach(key => {
          control.get(key)?.markAsTouched();
        });
      }
    });
  }

  getValid(): boolean {
    return this.invoiceForm.valid;
  }

  getFormValue() {
    this.markAllFieldsAsTouched();
    if (this.invoiceForm.valid) {
      return {
        details: this.invoiceForm.value.details,
        totals: this.totals
      };
    }
    return null;
  }

  fetchProduct() {
    this.open = false;
    this.products = this.fetchData;
    this.allproducts = this.fetchData;

    this.open = true
    if (!this.dataShared) {
      this.addItem();
    } else {
      this.initDetailsFromData()
    }
  }

  /*-------------------- Start FormArray Function --------------------- */
  //get value Product 
  receiveMessage($event: any, index: any) {
    this.message = $event;
    (this.invoiceForm.get('details') as FormArray).at(index).get('productId')?.setValue(this.message);
    (this.invoiceForm.get('details') as FormArray).at(index).get('index')?.setValue(index);
    let findItem = this.products.find((item: any) => item.id === this.message);
    if (!findItem['used']) {
      findItem['used'] = true;
    }

    if (!this.productsSelected[index]) {
      this.productsSelected.push(findItem)
    } else {
      this.productsSelected[index] = null;
      this.productsSelected[index] = findItem;
    }
    this.products = this.allproducts.filter((item: any) => !item.used);

    // Set the unit price from the selected product without disabling the control
    if (findItem && findItem.price) {
      const unitPriceControl = (this.invoiceForm.get('details') as FormArray).at(index).get('unitPrice');
      unitPriceControl?.setValue(findItem.price);
    }
  }
  // sotre value sleceted in array or not  return ( true or false)
  getValueSelected(i: number): string | undefined {
    const control = this.details.at(i).get('productId');
    if (control && control.value) {
      const selected = this.allproducts.find(item => item.id === control.value);
      return selected?.name;
    }
    return undefined;
  }
  // unselect value in array
  unSelect(index: number): void {
    const control = this.details.at(index);
    const selectedId = control.get('productId')?.value;

    if (!selectedId) return;

    // Marquer le composant comme non utilisé
    const original = this.allproducts.find((item: any) => item.id === selectedId);
    if (original) {
      original.used = false;
    }

    // Réinitialiser les valeurs du groupe
    control.patchValue({
      productId: '',
      index
    });

    // Mettre à jour la liste des composants disponibles
    this.products = this.allproducts.filter((item: any) => !item.used);
  }
  // Add new product control
  addProduct(index: any): void {
    this.productsSelected[index + 1] = [];
    this.products = this.products.filter((item: any) => !item.used)
    this.details.push(this.fb.group({
      productId: ['', Validators.required],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      quantity: [1, [Validators.required, Validators.min(1)]],
      discount: [0, [Validators.min(0)]],
      tva: [0, Validators.required],

      index
    }));
  }
  // Remove product control
  removeProduct(index: number): void {
    if (this.details.length > 1) {
      // Step 1: Mark the removed product as unused (if it exists in selected)
      const removedItem = this.productsSelected[index];
      if (removedItem) {
        const original = this.allproducts.find((item: any) => item.id === removedItem.id);
        if (original) {
          original.used = false;
        }
      }

      // Step 2: Remove from selected list
      this.productsSelected.splice(index, 1);

      // Step 3: Remove from the form array
      this.details.removeAt(index);

      // Step 4: Update working list (filtered to only unused)
      this.products = this.allproducts.filter((item: any) => !item.used);
    }
  }

  /*-------------------- End FormArray Function --------------------- */
  onTvaChange(event: Event, index: number) {
    const value = parseFloat((event.target as HTMLSelectElement).value);
    const formArray = this.invoiceForm.get('details') as FormArray;
    const formGroup = formArray.at(index);
    formGroup.get('tva')?.setValue(value);
  }

 initDetailsFromData(): void {
  this.details.clear();
  this.dataShared.details.forEach((item: any) => {
    this.details.push(this.fb.group({
      productId: [item.productId, Validators.required],
      unitPrice: [item.unitPrice, [Validators.required, Validators.min(0)]],
      quantity: [item.quantity, [Validators.required, Validators.min(1)]],
      discount: [item.discount || 0, [Validators.min(0)]],
      tva: [item.tva || 0.07, Validators.required]
    }));
  });

  this.dataShared.details.forEach((item: any) => {
    const found = this.products.find((comp: any) => comp.id === item.productId);
    console.log("found:", found);
    if (found) found.used = true;
    this.productsSelected.push(found);
  });

  console.log("productsSelected:", this.productsSelected);
  this.products = this.products.filter((item: any) => !item.used);
  console.log("products:", this.products);
}
}