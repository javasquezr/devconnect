import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/post.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();

  constructor() {
    this.loadUser();
  }

  /**
   * Cargar usuario desde LocalStorage
   */
  private loadUser(): void {
    const stored = localStorage.getItem('devconnect_user');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        this.currentUserSubject.next({
          ...user,
          createdAt: new Date(user.createdAt)
        });
      } catch (error) {
        console.error('Error al cargar usuario:', error);
      }
    }
  }

  /**
   * Guardar usuario
   */
  private saveUser(user: User | null): void {
    if (user) {
      localStorage.setItem('devconnect_user', JSON.stringify(user));
      this.currentUserSubject.next(user);
    } else {
      localStorage.removeItem('devconnect_user');
      this.currentUserSubject.next(null);
    }
  }

  /**
   * Registro (mock Firebase Auth)
   */
  register(email: string, password: string, displayName: string): Observable<User> {
    return new Observable(observer => {
      setTimeout(() => {
        const user: User = {
          id: this.generateId(),
          email: email,
          displayName: displayName,
          photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`,
          createdAt: new Date()
        };
        this.saveUser(user);
        observer.next(user);
        observer.complete();
      }, 500);
    });
  }

  /**
   * Login (mock Firebase Auth)
   */
  login(email: string, password: string): Observable<User> {
    return new Observable(observer => {
      setTimeout(() => {
        // Buscar usuario existente o crear uno nuevo
        const stored = localStorage.getItem('devconnect_user');
        let user: User;
        
        if (stored) {
          user = JSON.parse(stored);
          user.createdAt = new Date(user.createdAt);
        } else {
          user = {
            id: this.generateId(),
            email: email,
            displayName: email.split('@')[0],
            photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(email.split('@')[0])}&background=random`,
            createdAt: new Date()
          };
        }
        
        this.saveUser(user);
        observer.next(user);
        observer.complete();
      }, 500);
    });
  }

  /**
   * Logout
   */
  logout(): void {
    this.saveUser(null);
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Verificar si está autenticado
   */
  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  /**
   * Generar ID único
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

