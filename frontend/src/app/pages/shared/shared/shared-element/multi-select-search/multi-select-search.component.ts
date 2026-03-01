import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelect } from '@angular/material/select';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { ReplaySubject, Subject, takeUntil, take } from 'rxjs';
import { RequestsService } from '../../services/requests.service';

@Component({
  selector: 'app-multi-select-search',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgxMatSelectSearchModule],
  templateUrl: './multi-select-search.component.html',
  styleUrl: './multi-select-search.component.scss'
})
export class MultiSelectSearchComponent implements OnInit, OnDestroy {
  errorMsg: any = null;
  open = true;
  value: any;
  @Input() path!: string;
  @Input() mode!: string;
  @Input() item!: any[]; // Changed to expect an array of items
  @Input() dataShared!: any[];

  @Output() messageEvent = new EventEmitter<any[]>(); // Updated to emit array of items

  protected data: any[] = [];
  public dataCtrl: FormControl = new FormControl();
  public dataFilterCtrl: FormControl = new FormControl();
  public filteredBanks: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  @ViewChild('multiSelect') multiSelect!: MatSelect;
  protected _onDestroy = new Subject<void>();

  constructor(private requestService: RequestsService) { }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataShared']) {
      this.data = changes['dataShared'].currentValue;
      this.filteredBanks.next(this.data.slice());
      
      // If we have initial selected items, set them
      if (this.item && this.item.length > 0) {
        this.setInitialSelections();
      }
    }
  }

  ngOnInit(): void {
    if (this.data.length > 0) { 
      if (this.mode === "update" || this.mode === "create") {
        this.setInitialSelections();
      }

      this.dataFilterCtrl.valueChanges
        .pipe(takeUntil(this._onDestroy))
        .subscribe(() => {
          this.filterBanks();
        });
    }    
  }
 
  setInitialSelections() {
    if (this.item && this.item.length > 0) {
      // Find all items in data that match the selected items
      const selectedItems = this.data.filter(dataItem => 
        this.item.some(selectedItem => selectedItem.id === dataItem.id)
      );
      this.dataCtrl.setValue(selectedItems);
    }
  }

  getValue(event: any) {
    this.messageEvent.emit(this.dataCtrl.value);
  }

  ngOnDestroy() {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  protected setInitialValue() {
    this.filteredBanks
      .pipe(take(1), takeUntil(this._onDestroy))
      .subscribe(() => {
        this.multiSelect.compareWith = (a: any, b: any) => a && b && a.id === b.id;
      });
  }

  protected filterBanks() {
    if (!this.data) {
      return;
    }
    let search = this.dataFilterCtrl.value;
    if (!search) {
      this.filteredBanks.next(this.data.slice());
      return;
    } else {
      search = search.toLowerCase();
    }
    this.filteredBanks.next(
      this.data.filter((data: any) => data.name.toLowerCase().includes(search))
    );
  }
}