import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.html',
  styleUrl: './landing.css'
})
export class LandingComponent {

  constructor(private router: Router) {}

  login() {
    this.router.navigate(['/login']);
  }

  register() {
    this.router.navigate(['/register']);
  }

  features = [
    {
      icon: '🎨',
      title: 'Drag & Drop Builder',
      description: 'Design professional portfolios without coding.'
    },
    {
      icon: '⚡',
      title: 'Real-Time Editing',
      description: 'See every change instantly while building.'
    },
    {
      icon: '🌍',
      title: 'One-Click Publishing',
      description: 'Publish and share your portfolio online.'
    },
    {
      icon: '📊',
      title: 'Portfolio Analytics',
      description: 'Track views, engagement and visitors.'
    }
  ];
}
