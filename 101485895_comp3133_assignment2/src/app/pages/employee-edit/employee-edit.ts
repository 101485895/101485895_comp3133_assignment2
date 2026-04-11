import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Employee, EmployeeService } from '../../core/services/employee';
import { UploadService } from '../../core/services/upload';
import { Session } from '../../core/services/session';

@Component({
  selector: 'app-employee-edit',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './employee-edit.html',
  styleUrl: './employee-edit.css'
})
export class EmployeeEdit implements OnInit {
  employeeId = '';
  currentEmployee: Employee | null = null;
  errorMessage = '';
  successMessage = '';
  isLoading = true;
  isSubmitting = false;
  selectedFile: File | null = null;
  selectedFileName = '';

  employeeForm;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private employeeService: EmployeeService,
    private uploadService: UploadService,
    private sessionService: Session,
    private cdr: ChangeDetectorRef
  ) {
    this.employeeForm = this.fb.group({
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      email: ['', [Validators.email]],
      gender: [''],
      designation: ['', [Validators.required]],
      salary: [1000, [Validators.required, Validators.min(1000)]],
      date_of_joining: ['', [Validators.required]],
      department: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    if (!this.sessionService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const employeeId = this.route.snapshot.paramMap.get('id');

    if (!employeeId) {
      this.errorMessage = 'Employee ID is missing.';
      this.isLoading = false;
      return;
    }

    this.employeeId = employeeId;
    this.loadEmployee(employeeId);
  }

  loadEmployee(id: string): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.getEmployeeById(id).subscribe({
      next: (employee) => {
        this.currentEmployee = employee;

        this.employeeForm.patchValue({
          first_name: employee.first_name,
          last_name: employee.last_name,
          email: employee.email || '',
          gender: employee.gender || '',
          designation: employee.designation,
          salary: employee.salary,
          date_of_joining: this.formatDateForInput(employee.date_of_joining),
          department: employee.department
        });

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load employee for edit error:', error);
        this.errorMessage = error.message || 'Failed to load employee.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatDateForInput(dateValue: string): string {
    if (!dateValue) {
      return '';
    }

    let date: Date;

    if (/^\d+$/.test(dateValue)) {
      date = new Date(Number(dateValue));
    } else {
      date = new Date(dateValue);
    }

    if (isNaN(date.getTime())) {
      return '';
    }

    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.selectedFile = file;
    this.selectedFileName = file ? file.name : '';
  }

  onSubmit(): void {
    if (!this.employeeId) {
      this.errorMessage = 'Employee ID is missing.';
      return;
    }

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();

      if (this.date_of_joining?.hasError('required')) {
        this.errorMessage = 'Please pick a date of joining.';
      } else {
        this.errorMessage = 'Please fix the validation errors before submitting.';
      }

      this.cdr.detectChanges();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;
    this.cdr.detectChanges();

    const formValue = this.employeeForm.getRawValue();

    const submitUpdate = (employeePhotoUrl?: string) => {
      this.employeeService.updateEmployee({
        eid: this.employeeId,
        first_name: formValue.first_name ?? '',
        last_name: formValue.last_name ?? '',
        email: (formValue.email ?? '').trim() || undefined,
        gender: (formValue.gender ?? '').trim() || undefined,
        designation: formValue.designation ?? '',
        salary: Number(formValue.salary),
        date_of_joining: formValue.date_of_joining ?? '',
        department: formValue.department ?? '',
        employee_photo: employeePhotoUrl ?? this.currentEmployee?.employee_photo
      }).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.successMessage = 'Employee updated successfully.';
          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/employees']);
          }, 1000);
        },
        error: (error) => {
          console.error('Update employee error:', error);
          this.errorMessage = error.message || 'Failed to update employee.';
          this.isSubmitting = false;
          this.cdr.detectChanges();
        }
      });
    };

    if (this.selectedFile) {
      this.uploadService.uploadImage(this.selectedFile).subscribe({
        next: (uploadResponse) => {
          submitUpdate(uploadResponse.url);
        },
        error: () => {
          this.errorMessage = 'Image upload failed.';
          this.isSubmitting = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      submitUpdate();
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