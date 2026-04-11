import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { EmployeeService } from '../../core/services/employee';
import { UploadService } from '../../core/services/upload';
import { Session } from '../../core/services/session';

@Component({
  selector: 'app-employee-add',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './employee-add.html',
  styleUrl: './employee-add.css'
})
export class EmployeeAdd {
  errorMessage = '';
  successMessage = '';
  isSubmitting = false;
  selectedFile: File | null = null;
  selectedFileName = '';

  employeeForm;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private uploadService: UploadService,
    private sessionService: Session,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    if (!this.sessionService.isLoggedIn()) {
      this.router.navigate(['/login']);
    }

    this.employeeForm = this.fb.group({
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      gender: ['', [Validators.required]],
      designation: ['', [Validators.required]],
      salary: [1000, [Validators.required, Validators.min(1000)]],
      date_of_joining: ['', [Validators.required]],
      department: ['', [Validators.required]]
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.selectedFile = file;
    this.selectedFileName = file ? file.name : '';
  }

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;
    this.cdr.detectChanges();

    const formValue = this.employeeForm.getRawValue();

    const submitEmployee = (employeePhotoUrl?: string) => {
      this.employeeService.addEmployee({
        first_name: formValue.first_name ?? '',
        last_name: formValue.last_name ?? '',
        email: (formValue.email ?? '').trim() || undefined,
        gender: (formValue.gender ?? '').trim() || undefined,
        designation: formValue.designation ?? '',
        salary: Number(formValue.salary),
        date_of_joining: formValue.date_of_joining ?? '',
        department: formValue.department ?? '',
        employee_photo: employeePhotoUrl
      }).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.successMessage = 'Employee added successfully.';
          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/employees']);
          }, 1000);
        },
        error: (error) => {
          console.error('Add employee error:', error);
          this.errorMessage = error.message || 'Failed to add employee.';
          this.isSubmitting = false;
          this.cdr.detectChanges();
        }
      });
    };

    if (this.selectedFile) {
      this.uploadService.uploadImage(this.selectedFile).subscribe({
        next: (uploadResponse) => {
          submitEmployee(uploadResponse.url);
        },
        error: (error) => {
          console.error('Image upload error:', error);
          this.errorMessage = 'Image upload failed.';
          this.isSubmitting = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      submitEmployee();
    }
  }

  get first_name() {
    return this.employeeForm.get('first_name');
  }

  get last_name() {
    return this.employeeForm.get('last_name');
  }

  get email() {
    return this.employeeForm.get('email');
  }

  get designation() {
    return this.employeeForm.get('designation');
  }

  get salary() {
    return this.employeeForm.get('salary');
  }

  get date_of_joining() {
    return this.employeeForm.get('date_of_joining');
  }

  get department() {
    return this.employeeForm.get('department');
  }
}