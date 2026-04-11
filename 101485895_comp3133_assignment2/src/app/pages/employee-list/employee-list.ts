import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { Employee, EmployeeService } from '../../core/services/employee';
import { Session } from '../../core/services/session';

@Component({
  selector: 'app-employee-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {
  employees: Employee[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private employeeService: EmployeeService,
    private sessionService: Session,
    private router: Router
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
        console.log('Employees received:', employees);

        this.employees = employees;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading employees:', error);

        this.errorMessage = error.message || 'Failed to load employees.';
        this.isLoading = false;
      }
    });
  }

  logout(): void {
    this.sessionService.clear();
    this.router.navigate(['/login']);
  }
  
}