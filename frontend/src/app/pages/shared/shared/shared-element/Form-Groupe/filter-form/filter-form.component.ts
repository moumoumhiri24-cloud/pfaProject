import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DynamicField } from '../../../interface/filed-form';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-filter-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './filter-form.component.html',
  styleUrl: './filter-form.component.scss'
})
export class FilterFormComponent implements OnInit {

  @Input() fields: DynamicField[] = [];
  @Output() filterChanged = new EventEmitter<any>();

  filterForm!: FormGroup;

  constructor(private fb: FormBuilder) { }


  ngOnInit(): void {
    const group: any = {};
    this.fields.forEach(field => {
      group[field.name] = [''];
    });
    this.filterForm = this.fb.group(group);
  }

  isFilterDisabled(): boolean {
    return Object.values(this.filterForm.value).every(value => !value);
  }

  previousFilterValues: any = null;

  onFilter() {
    const currentValues = this.filterForm.value;

    if (JSON.stringify(currentValues) !== JSON.stringify(this.previousFilterValues)) {
      this.previousFilterValues = { ...currentValues };
      this.filterChanged.emit(currentValues);
    }
  }

  resetFilter() {
    this.filterForm.reset();
    this.fields.forEach(field => {
      this.filterForm.get(field.name)?.setValue('');
    })
    this.filterChanged.emit(this.filterForm.value);
  }

}
