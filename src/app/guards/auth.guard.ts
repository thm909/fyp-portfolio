import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router
} from '@angular/router';

import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {

    // SSR 环境
    if (typeof window === 'undefined') {
      return true;
    }

    // 已登录
    if (this.auth.isLoggedIn()) {
      return true;
    }

    // 未登录
    this.router.navigate(['/login']);
    return false;
  }
}
