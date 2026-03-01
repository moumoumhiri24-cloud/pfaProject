export interface DynamicField {
  name: string;
  label?: string;
  type: 'text' | 'select' | 'email' | 'number' | 'checkbox' | 'radio' | 'textarea' | 'file' | 'date' | 'time' | 'color' | 'password' | 'hidden' | 'tel' | 'url' | 'search' | 'range' | 'month' | 'week' | 'datetime-local';
  class: string;
  placeholder?: string;
  disabled?: boolean;
  value?: any;
  validators?: {
    type: 'required' | 'email' | 'maxLength' | 'pattern' | 'minLength' | 'extension' | 'fileSize' ;	
    value?: any;
    message: string;
  }[];
  icon?: string;
  options?: { value: string | boolean; label: string }[];
  extension?:string[],
  condition?: () => boolean;
}
