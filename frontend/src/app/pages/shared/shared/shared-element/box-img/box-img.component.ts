import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RequestsService } from '../../services/requests.service';

@Component({
  selector: 'app-box-img',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './box-img.component.html',
  styleUrl: './box-img.component.scss'
})
export class BoxImgComponent implements OnInit {
  public allFiles: any[] = [];
  public oldFiles: any[] = [];

  @Input() img_uri: any[] = [];
  @Input() acceptedExtensions: any[] = [];
  @Input()  limitImgNumber = 10 ;

  @Output() dataShared = new EventEmitter<{ allFiles: any[]; oldFiles: any[], img_uri :any[] }>();
  constructor(private requestService :RequestsService) { }


  ngOnInit(): void {
    if (this.img_uri.length > 0) {
      const updatedList : any  = [];
  
      this.img_uri.forEach((item: any) => {
        this.loadImage(item,  updatedList);
      });
   
      this.img_uri = updatedList;
    }
  }
  


  photoTake(event: Event ): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const files = Array.from(input.files);
  
      if (this.img_uri.length + files.length > this.limitImgNumber) {
        alert(`You can upload a maximum of ${this.limitImgNumber} photos.`);
        return;
      }
  
      files.forEach(file => {
        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        if (!fileExtension || !this.acceptedExtensions.includes(fileExtension)) {
          alert(`Invalid file type: ${file.name}. Allowed types: ${this.acceptedExtensions.join(', ')}`);
          return;
        }
  
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            this.img_uri.push(reader.result); 
            this.allFiles.push(file); 
          }
        };
        reader.readAsDataURL(file); 
      });
    }
  
    input.value = ''; 
    this.emitData();

  }
  

  deleteImg(item: any): void {
    const index = this.img_uri.indexOf(item);
    if (index > -1) {
      if (this.oldFiles[index]) {
        this.oldFiles.splice(index, 1);
      } else {
        this.allFiles.splice(index - this.oldFiles.length, 1);
      }
      this.img_uri.splice(index, 1);
    }
    this.emitData();
  }

  loadImage(fileName: any,  targetArray: any[]) {
    this.requestService.getFile('auth/getFile/' + fileName.img_uri).subscribe(
      (blob: Blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          targetArray.push( base64);
          this.oldFiles.push(fileName);
        };
        reader.readAsDataURL(blob);
      },
      (error) => {
        console.error('Error loading image:', error);
      }
    );
    this.emitData();
  }

  emitData() {
    this.dataShared.emit({
      allFiles : this.allFiles,
      oldFiles : this.oldFiles,
      img_uri : this.img_uri,
    });
  }
  


}
