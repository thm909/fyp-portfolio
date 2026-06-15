import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {

  email = '';
  password = '';
  role: 'student' | 'admin' = 'student';

  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  register() {

    this.loading = true;
    this.error = '';

    this.auth.register({
      email: this.email,
      password: this.password,
      role: this.role
    }).subscribe({

      next: (res: any) => {
        this.loading = false;
        alert(res.message); // ⭐ 成功提示
        this.router.navigate(['/login']);
      },

      error: (err) => {
        this.loading = false;

        // ⭐ 关键：后端 ResponseStatusException
        this.error =
          err?.error?.message ||
          err?.error ||
          'Server error';

        console.log('REGISTER ERROR:', err);
      }
    });
  }
}
