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

export interface AddEmployeeInput {
  first_name: string;
  last_name: string;
  email?: string;
  gender?: string;
  designation: string;
  salary: number;
  date_of_joining: string;
  department: string;
  employee_photo?: string;
}

export interface UpdateEmployeeInput {
  eid: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  gender?: string;
  designation?: string;
  salary?: number;
  date_of_joining?: string;
  department?: string;
  employee_photo?: string;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

interface GetAllEmployeesResponse {
  getAllEmployees: Employee[];
}

interface GetEmployeeByIdResponse {
  getEmployeeById: Employee | null;
}

interface AddEmployeeResponse {
  addNewEmployee: {
    success: boolean;
    message: string;
    employee: Employee | null;
  };
}

interface UpdateEmployeeResponse {
  updateEmployeeById: {
    success: boolean;
    message: string;
    employee: Employee | null;
  };
}

interface DeleteEmployeeResponse {
  deleteEmployeeById: {
    success: boolean;
    message: string;
    employee: Employee | null;
  };
}

interface SearchEmployeesResponse {
  searchEmployees: Employee[];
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

  getEmployeeById(id: string): Observable<Employee> {
  const query = `
    query GetEmployeeById($eid: ID!) {
      getEmployeeById(eid: $eid) {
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

  return this.http.post<GraphQLResponse<GetEmployeeByIdResponse>>(this.graphqlUrl, {
    query,
    variables: { eid: id }
  }).pipe(
    map((response) => {
      if (response.errors?.length) {
        throw new Error(response.errors[0].message);
      }

      const employee = response.data?.getEmployeeById;

      if (!employee) {
        throw new Error('Employee not found.');
      }

      return employee;
    })
  );
}

  addEmployee(input: AddEmployeeInput): Observable<Employee> {
  const mutation = `
    mutation AddNewEmployee(
      $first_name: String!
      $last_name: String!
      $email: String
      $gender: String
      $designation: String!
      $salary: Float!
      $date_of_joining: String!
      $department: String!
      $employee_photo: String
    ) {
      addNewEmployee(
        first_name: $first_name
        last_name: $last_name
        email: $email
        gender: $gender
        designation: $designation
        salary: $salary
        date_of_joining: $date_of_joining
        department: $department
        employee_photo: $employee_photo
      ) {
        success
        message
        employee {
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
    }
  `;

  return this.http.post<GraphQLResponse<AddEmployeeResponse>>(this.graphqlUrl, {
    query: mutation,
    variables: input
  }).pipe(
    map((response) => {
      if (response.errors?.length) {
        throw new Error(response.errors[0].message);
      }

      const result = response.data?.addNewEmployee;

      if (!result) {
        throw new Error('Failed to add employee.');
      }

      if (!result.success || !result.employee) {
        throw new Error(result.message || 'Failed to add employee.');
      }

      return result.employee;
    })
  );
  }
  updateEmployee(input: UpdateEmployeeInput): Observable<Employee> {
  const mutation = `
    mutation UpdateEmployeeById(
      $eid: ID!
      $first_name: String
      $last_name: String
      $email: String
      $gender: String
      $designation: String
      $salary: Float
      $date_of_joining: String
      $department: String
      $employee_photo: String
    ) {
      updateEmployeeById(
        eid: $eid
        first_name: $first_name
        last_name: $last_name
        email: $email
        gender: $gender
        designation: $designation
        salary: $salary
        date_of_joining: $date_of_joining
        department: $department
        employee_photo: $employee_photo
      ) {
        success
        message
        employee {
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
    }
  `;

  return this.http.post<GraphQLResponse<UpdateEmployeeResponse>>(this.graphqlUrl, {
    query: mutation,
    variables: input
  }).pipe(
    map((response) => {
      if (response.errors?.length) {
        throw new Error(response.errors[0].message);
      }

      const result = response.data?.updateEmployeeById;

      if (!result) {
        throw new Error('Failed to update employee.');
      }

      if (!result.success || !result.employee) {
        throw new Error(result.message || 'Failed to update employee.');
      }

      return result.employee;
    })
  );
  }

  deleteEmployee(id: string): Observable<Employee> {
    const mutation = `
      mutation DeleteEmployeeById($eid: ID!) {
        deleteEmployeeById(eid: $eid) {
          success
          message
          employee {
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
      }
    `;

    return this.http.post<GraphQLResponse<DeleteEmployeeResponse>>(this.graphqlUrl, {
      query: mutation,
      variables: { eid: id }
    }).pipe(
      map((response) => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }

        const result = response.data?.deleteEmployeeById;

        if (!result) {
          throw new Error('Failed to delete employee.');
        }

        if (!result.success || !result.employee) {
          throw new Error(result.message || 'Failed to delete employee.');
        }

        return result.employee;
      })
    );
  }
  searchEmployees(filters: { designation?: string; department?: string }): Observable<Employee[]> {
    const query = `
      query SearchEmployees($designation: String, $department: String) {
        searchEmployees(designation: $designation, department: $department) {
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

    return this.http.post<GraphQLResponse<SearchEmployeesResponse>>(this.graphqlUrl, {
      query,
      variables: filters
    }).pipe(
      map((response) => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }

        return response.data?.searchEmployees ?? [];
      })
    );
  }
}