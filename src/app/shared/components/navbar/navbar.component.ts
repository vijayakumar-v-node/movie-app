import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class Navbar {
  @Output() logoutClicked = new EventEmitter<void>();

  constructor(private router: Router) {}

  goToHome(): void {
    this.router.navigate(['/movies']);
  }
}
