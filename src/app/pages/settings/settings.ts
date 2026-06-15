import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrls: ['./settings.css']
})
export class Settings implements OnInit {

  editing = false;
  isLoggingOut = false; // 新增状态：控制确认过程

  user = {
    name: '',
    email: '',
    avatar: 'https://i.pravatar.cc/100'
  };

  constructor(private router: Router) {}

  ngOnInit() {
    this.user.name = localStorage.getItem('name') || 'Your Name';
    this.user.email = localStorage.getItem('email') || 'your@email.com';
  }

  toggleEdit() { this.editing = !this.editing; }

  saveProfile() {
    localStorage.setItem('name', this.user.name);
    localStorage.setItem('email', this.user.email);
    this.editing = false;
    alert('Profile updated!');
  }

  // 触发确认阶段
  triggerLogout() {
    this.isLoggingOut = true;
  }

  // 实际执行退出
  confirmLogout(): void {
    localStorage.clear();
    this.router.navigateByUrl('/');
  }

  // 取消操作
  cancelLogout() {
    this.isLoggingOut = false;
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
