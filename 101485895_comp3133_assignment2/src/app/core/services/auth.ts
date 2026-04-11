import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

interface AuthUser {
  _id?: string;
  username: string;
  email: string;
}

interface LoginResponse {
  login: {
    success: boolean;
    message: string;
    user: AuthUser | null;
  };
}

interface SignupResponse {
  signup: {
    success: boolean;
    message: string;
    user: AuthUser | null;
  };
}

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private readonly graphqlUrl = 'https://comp3133-101485895-assignment1.onrender.com/graphql';

  constructor(private http: HttpClient) {}

  login(loginInput: {
    username?: string;
    email?: string;
    password: string;
  }): Observable<AuthUser> {
    const query = `
      query Login($username: String, $email: String, $password: String!) {
        login(username: $username, email: $email, password: $password) {
          success
          message
          user {
            _id
            username
            email
          }
        }
      }
    `;

    return this.http.post<GraphQLResponse<LoginResponse>>(this.graphqlUrl, {
      query,
      variables: loginInput
    }).pipe(
      map((response): AuthUser => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }

        const loginResult = response.data?.login;

        if (!loginResult) {
          throw new Error('Login failed.');
        }

        if (!loginResult.success || !loginResult.user) {
          throw new Error(loginResult.message || 'Invalid login credentials.');
        }

        return loginResult.user;
      })
    );
  }

  signup(signupInput: {
    username: string;
    email: string;
    password: string;
  }): Observable<AuthUser> {
    const mutation = `
      mutation Signup($username: String!, $email: String!, $password: String!) {
        signup(username: $username, email: $email, password: $password) {
          success
          message
          user {
            _id
            username
            email
          }
        }
      }
    `;

    return this.http.post<GraphQLResponse<SignupResponse>>(this.graphqlUrl, {
      query: mutation,
      variables: signupInput
    }).pipe(
      map((response): AuthUser => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }

        const signupResult = response.data?.signup;

        if (!signupResult) {
          throw new Error('Signup failed.');
        }

        if (!signupResult.success || !signupResult.user) {
          throw new Error(signupResult.message || 'Signup failed.');
        }

        return signupResult.user;
      })
    );
  }
}