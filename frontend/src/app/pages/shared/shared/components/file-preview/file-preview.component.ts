import { Component, Inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RequestsService } from '../../services/requests.service';

@Component({
  selector: 'app-file-preview',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './file-preview.component.html',
  styleUrls: ['./file-preview.component.scss']
})
export class FilePreviewComponent implements OnDestroy {
  fileUrl: SafeResourceUrl | null = null;
  fileType: string;
  fileName: string;
  isLoading = true;
  error: string | null = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { filePath: string },
    private sanitizer: DomSanitizer,
    private requestService: RequestsService
  ) {
    this.fileName = this.data.filePath.split('/').pop() || '';
    this.fileType = this.getFileType(this.fileName);
    this.loadFile();
  }

  private loadFile() {
    this.isLoading = true;
    this.error = null;

    this.requestService.getFile("auth/getFile/"+this.data.filePath).subscribe({
      next: (blob: Blob) => {
        const objectUrl = URL.createObjectURL(blob);
        this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Failed to load file';
        this.isLoading = false;
        console.error('Error loading file:', err);
      }
    });
  }

  private getFileType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return 'image';
      default:
        return 'unknown';
    }
  }

  ngOnDestroy() {
    // Clean up object URL when component is destroyed
    if (this.fileUrl) {
      URL.revokeObjectURL(this.fileUrl.toString());
    }
  }
} 