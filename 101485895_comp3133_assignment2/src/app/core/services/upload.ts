import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UploadResponse {
  success: boolean;
  url: string;
  public_id: string;
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private readonly uploadUrl = 'https://comp3133-101485895-assignment1.onrender.com/upload';

  constructor(private http: HttpClient) {}

  uploadImage(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('image', file);

    return this.http.post<UploadResponse>(this.uploadUrl, formData);
  }
}