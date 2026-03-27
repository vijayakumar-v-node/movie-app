import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environments';

export interface AuthPayload {
  email: string;
  password: string;
  name?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}users`;
  private readonly tokenKey = 'token';

  constructor(private http: HttpClient) {}

  login(data: AuthPayload): Observable<any> {
    return this.http
      .post<any>(`${this.baseUrl}/login`, data)
      .pipe(tap((res) => this.maybeSaveToken(res)));
  }

  register(data: AuthPayload): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/register`, data);
  }

  saveToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private maybeSaveToken(res: any) {
    // Support common backend token field names.
    const token =
      res?.token ?? res?.accessToken ?? res?.access_token ?? res?.jwt;
    if (typeof token === 'string' && token.length > 0) {
      this.saveToken(token);
    }
  }
}