import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RxReactiveFormsModule } from '@rxweb/reactive-form-validators';
import { DynamicField } from '../../../interface/filed-form';
import { RxwebValidators } from '@rxweb/reactive-form-validators';

@Component({
  selector: 'app-forms',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, RxReactiveFormsModule],
  templateUrl: './forms.component.html',
  styleUrl: './forms.component.scss'
})
export class FormsComponent {

  @Input() fields: DynamicField[] = [];

  @Output() formSubmitted = new EventEmitter<{ values: any; valid: boolean }>();

  @Output() formStatus = new EventEmitter<{ values: any; valid: boolean }>();


  filterForm!: FormGroup;
  professionalInfoForm: any;
  imagePreviewUrl: string | null = null;
  isImage = false;
  isPDF = false;
  selectedFile: File | null = null;

  constructor(private fb: FormBuilder) { }


  ngOnInit(): void {
    const group: { [key: string]: FormControl } = {};

    this.fields.forEach(field => {
      const validators = [];

      if (field.validators) {
        for (const v of field.validators) {
          switch (v.type) {
            case 'required':
              validators.push(Validators.required);
              break;
            case 'email':
              validators.push(Validators.email);
              break;
            case 'pattern':
              validators.push(Validators.pattern(v.value!));
              break;
            case 'minLength':
              validators.push(Validators.minLength(Number(v.value)));
              break;
            case 'maxLength':
              validators.push(Validators.maxLength(Number(v.value)));
              break;
            case 'extension':
                console.log('catched')
              validators.push(RxwebValidators.extension({ extensions: v.value }));
              break;
            case 'fileSize':
              validators.push((control: any) => {
                const file = control.value;
                if (file && file.size > v.value) {
                  return { fileSize: true };
                }
                return null;
              });
              break;
          }
        }
      }


      group[field.name] = new FormControl(
        { value: field.value ?? '', disabled: field.disabled ?? false },
        validators
      );
    });

    this.filterForm = this.fb.group(group);

    this.filterForm.valueChanges.subscribe(() => {
      this.emitFormStatus();
    });

  }

  getFieldErrorMessage(field: DynamicField): string {
    const control = this.filterForm.get(field.name);
    if (!control || !control.errors) return '';

    const errorKey = Object.keys(control.errors)[0].toLowerCase();
    const error = control.errors[errorKey];

    const matchingValidator = field.validators?.find(v => v.type.toLowerCase() === errorKey);

    switch (errorKey) {
      case 'required':
        return matchingValidator?.message || 'Ce champ est obligatoire.';
      case 'minlength':
        return matchingValidator?.message.replace('{minLength}', error.requiredLength) || 'La longueur minimale est requise.';
      case 'maxlength':
        return matchingValidator?.message.replace('{maxLength}', error.requiredLength) || 'La longueur maximale est dépassée.';
      case 'email':
        return matchingValidator?.message || 'L\'email n\'est pas valide.';
      case 'pattern':
        return matchingValidator?.message || 'Format invalide.';
      case 'extension':
        return matchingValidator?.message || 'Format non valide.';
      case 'fileSize':
        return matchingValidator?.message || 'Fichier trop volumineux.';
      default:
        return matchingValidator?.message || 'Champ invalide.';
    }

  }

  onCheckboxListChange(fieldName: string, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    const currentValue = this.filterForm.get(fieldName)?.value || [];
    if (checkbox.checked) {
      this.filterForm.get(fieldName)?.setValue([...currentValue, checkbox.value]);
    } else {
      this.filterForm.get(fieldName)?.setValue(currentValue.filter((v: string) => v !== checkbox.value));
    }
  }


  onFileChange(event: Event, fieldName: string): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const fileType = file.type;

      this.filterForm.get(fieldName)?.setValue(file);
      this.selectedFile = file;
      this.isImage = false;
      this.isPDF = false;

      if (fileType.startsWith('image/')) {
        this.isImage = true;
        const reader = new FileReader();
        reader.onload = () => {
          this.imagePreviewUrl = reader.result as string;
        };
        reader.readAsDataURL(file);
      } else if (fileType === 'application/pdf') {
        this.isPDF = true;
        this.imagePreviewUrl = null; // Clear preview if not image
      }
    } else {
      this.resetFilePreview();
    }
  }

  getValues() {
    return this.filterForm.getRawValue();
  }
  getValid() {
    return this.filterForm.valid;
  }
  submitForm() {
    this.filterForm.markAllAsTouched();
    this.formSubmitted.emit({
      values: this.filterForm.value,
      valid: this.filterForm.valid,
    });
  }
  emitFormStatus() {
    this.formStatus.emit({
      values: this.filterForm.getRawValue(),
      valid: this.filterForm.valid,
    });
  }

  markAllFieldsAsTouched(): void {
    Object.values(this.filterForm.controls).forEach(control => {
      control.markAsTouched();
      control.updateValueAndValidity();
    });
  }
  resetFilePreview() {
    this.selectedFile = null;
    this.isImage = false;
    this.isPDF = false;
    this.imagePreviewUrl = null;
    this.filterForm.get('yourFieldName')?.reset(); // Replace 'yourFieldName' with the actual one
  }



}
