import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Employee, EmployeeService } from '../../core/services/employee';
import { Session } from '../../core/services/session';

@Component({
  selector: 'app-employee-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './employee-detail.html',
  styleUrl: './employee-detail.css'
})
export class EmployeeDetail implements OnInit {
  employee: Employee | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private employeeService: EmployeeService,
    private sessionService: Session,
    private cdr: ChangeDetectorRef
  ) {}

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

    this.loadEmployee(employeeId);
  }

  loadEmployee(id: string): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.getEmployeeById(id).subscribe({
      next: (employee) => {
        this.employee = employee;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Employee detail error:', error);
        this.errorMessage = error.message || 'Failed to load employee details.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}