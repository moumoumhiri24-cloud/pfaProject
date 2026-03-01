import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormBuilder, FormArray, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-array',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './form-array.component.html',
  styleUrl: './form-array.component.scss'
})
export class FormArrayComponent {
  myForm: FormGroup;


  @Output() dataShared = new EventEmitter<{ formValue : any  }>();



  constructor(private fb: FormBuilder) {
    this.myForm = this.fb.group({
      items: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.addItem(); // start with one input
  }

  get items(): FormArray {
    return this.myForm.get('items') as FormArray;
  }

  addItem(): void {
    const itemGroup = this.fb.group({
      value: ['', Validators.required]
    });
    this.items.push(itemGroup);
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  handelDataSharedFormArray() {
    this.dataShared.emit({
      formValue : this.myForm.value,
    });
  }

  getFormValue(): any {
    this.myForm.markAllAsTouched(); // Show validation if needed
    if (this.myForm.valid) {
      return this.myForm.value;
    }
    return null;
  }
  
}