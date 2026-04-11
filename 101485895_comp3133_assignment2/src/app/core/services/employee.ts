import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Employee {
  _id: string;
  first_name: string;
  last_name: string;
  email?: string;
  gender?: string;
  designation: string;
  salary: number;
  date_of_joining: string;
  department: string;
  employee_photo?: string;
  created_at?: string;
  updated_at?: string;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

interface GetAllEmployeesResponse {
  getAllEmployees: Employee[];
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly graphqlUrl = 'https://comp3133-101485895-assignment1.onrender.com/graphql';

  constructor(private http: HttpClient) {}

  getAllEmployees(): Observable<Employee[]> {
    const query = `
      query GetAllEmployees {
        getAllEmployees {
          _id
          first_name
          last_name
          email
          gender
          designation
          salary
          date_of_joining
          department
          employee_photo
          created_at
          updated_at
        }
      }
    `;

    return this.http.post<GraphQLResponse<GetAllEmployeesResponse>>(this.graphqlUrl, {
      query
    }).pipe(
      map((response) => {
        console.log('Employee API response:', response);

        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }

        return response.data?.getAllEmployees ?? [];
      })
    );
  }
}