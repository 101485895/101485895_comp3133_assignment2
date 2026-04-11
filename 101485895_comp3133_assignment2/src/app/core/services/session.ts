import { Injectable } from '@angular/core';

export interface SessionUser {
  _id?: string;
  username: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class Session {
  private readonly storageKey = 'currentUser';

  setUser(user: SessionUser): void {
    localStorage.setItem(this.storageKey, JSON.stringify(user));
  }

  getUser(): SessionUser | null {
    const storedUser = localStorage.getItem(this.storageKey);
    return storedUser ? JSON.parse(storedUser) : null;
  }

  isLoggedIn(): boolean {
    return this.getUser() !== null;
  }

  clear(): void {
    localStorage.removeItem(this.storageKey);
  }
}