import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  email = '';
  password = '';
  loading = false;
  error = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  login() {
    this.loading = true;
    this.error = '';

    this.auth.login({
      email: this.email,
      password: this.password
    }).subscribe({
     next: (res: any) => {

       this.loading = false;

       const user = res?.user || {
         id: res?.userId,
         email: this.email,
         role: res?.role
       };

       if (user?.id) {
         localStorage.setItem('user', JSON.stringify(user));
         localStorage.setItem('userId', String(user.id)); // ⭐关键修复
       }

       console.log('LOGIN SUCCESS:', res);

       this.router.navigate(['/dashboard']);
     }
    });


  }
}
