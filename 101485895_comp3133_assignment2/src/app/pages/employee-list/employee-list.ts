import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Employee, EmployeeService } from '../../core/services/employee';
import { Session } from '../../core/services/session';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {
  employees: Employee[] = [];
  isLoading = true;
  errorMessage = '';
  designationFilter = '';
  departmentFilter = '';

  constructor(
    private employeeService: EmployeeService,
    private sessionService: Session,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.sessionService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.getAllEmployees().subscribe({
      next: (employees) => {
        this.employees = employees;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.errorMessage = error.message || 'Failed to load employees.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  searchEmployees(): void {
    const designation = this.designationFilter.trim();
    const department = this.departmentFilter.trim();

    if (!designation && !department) {
      this.loadEmployees();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.searchEmployees({
      designation: designation || undefined,
      department: department || undefined
    }).subscribe({
      next: (employees) => {
        this.employees = employees;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Search employees error:', error);
        this.errorMessage = error.message || 'Failed to search employees.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  resetSearch(): void {
    this.designationFilter = '';
    this.departmentFilter = '';
    this.loadEmployees();
  }

  deleteEmployee(employee: Employee): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.first_name} ${employee.last_name}?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';

    this.employeeService.deleteEmployee(employee._id!).subscribe({
      next: () => {
        this.employees = this.employees.filter((e) => e._id !== employee._id);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Delete employee error:', error);
        this.errorMessage = error.message || 'Failed to delete employee.';
        this.cdr.detectChanges();
      }
    });
  }

  logout(): void {
    this.sessionService.clear();
    this.router.navigate(['/login']);
  }
}