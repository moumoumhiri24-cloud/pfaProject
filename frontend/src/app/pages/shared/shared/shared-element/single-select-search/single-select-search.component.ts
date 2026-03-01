import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { ReplaySubject, Subject, takeUntil, take } from 'rxjs';
import { RequestsService } from '../../services/requests.service';

import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';

@Component({
  selector: 'app-single-select-search',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgxMatSelectSearchModule,    CommonModule,
      FormsModule,
      ReactiveFormsModule,
      MatFormFieldModule,
      MatSelectModule,
      MatOptionModule],
  
  templateUrl: './single-select-search.component.html',
  styleUrl: './single-select-search.component.scss'
})
export class SingleSelectSearchComponent implements OnInit,  OnDestroy {

  errorMsg: any = null;
  open = true;
  value: any
  @Input() path!: string;
  @Input() mode!: string;
  @Input() item!: string;
  @Input() dataShared!: any;
  @Input() placeholder: string = 'Sélectionner une option';
  @Input() required: boolean = false;

  @Output() messageEvent = new EventEmitter<string>();
  /** list of datas */
  protected data: any = [];

  /** control for the selected data */
  public dataCtrl: FormControl = new FormControl();

  /** control for the MatSelect filter keyword */
  public dataFilterCtrl: FormControl = new FormControl();

  /** list of datas filtered by search keyword */
  public filteredBanks: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  @ViewChild('singleSelect') singleSelect!: MatSelect;

  /** Subject that emits when the component has been destroyed. */
  protected _onDestroy = new Subject<void>();


  constructor(
    private requestService: RequestsService
  ) { }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataShared']) {
      this.data = changes['dataShared'].currentValue
      // load the initial data list
      this.filteredBanks.next(this.data.slice());
    }
  }
ngOnInit(): void {
  if (this.required) {
    this.dataCtrl.setValidators([Validators.required]);
  }
  if (this.data.length > 0) {
    if (this.mode === "update" || this.mode === "create") {
      const defaultProduct = this.data.find((product: any) => product.id === this.item);
      if (defaultProduct) {
        this.dataCtrl.setValue(defaultProduct);
      }
    }


    this.dataFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        this.filterBanks();
      });
  }
}

 
  getValue(event: any) {
    this.messageEvent.emit(this.dataCtrl.value?.id)
  }


  ngOnDestroy() {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  /**
   * Sets the initial value after the filteredBanks are loaded initially
   */
  protected setInitialValue() {
    this.filteredBanks
      .pipe(take(1), takeUntil(this._onDestroy))
      .subscribe(() => {
        // setting the compareWith property to a comparison function
        // triggers initializing the selection according to the initial value of
        // the form control (i.e. _initializeSelection())
        // this needs to be done after the filteredBanks are loaded initially
        // and after the mat-option elements are available
        this.singleSelect.compareWith = (a: any, b: any) => a && b && a.id === b.id;
      });
  }

  protected filterBanks() {
    if (!this.data) {
      return;
    }
    // get the search keyword
    let search = this.dataFilterCtrl.value;
    if (!search) {
      this.filteredBanks.next(this.data.slice());
      return;
    } else {
      search = search.toLowerCase();
    }

    if (this.mode === "update" || this.mode === "create") {
      // filter the datas
      this.filteredBanks.next(
        this.data.filter((data: any) => data.name.toLowerCase().indexOf(search) > -1)
      );
    } 
  }

  markAsTouched() {
  this.dataCtrl.markAsTouched();
  this.dataCtrl.updateValueAndValidity();
}


}
