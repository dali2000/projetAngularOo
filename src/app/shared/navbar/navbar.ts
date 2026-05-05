import { Component, HostListener, OnInit } from '@angular/core';
import { NgIf, NgFor, UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [NgIf, NgFor, UpperCasePipe, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  isRtl = false;
  isMobile = window.innerWidth < 768;
  isFullscreen = false;
  hideFullscreen = false;
  currentTheme = 'light';
  currentLang = 'en';
  showLangDropdown = false;
  showProfileDropdown = false;
  isAdmin = false;
  weather: any = null;
  weatherLoading = false;

  langOptions = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'ar', label: 'العربية' },
  ];

  get currentUser(): any {
    return null;
  }

  get userName(): string {
    return localStorage.getItem('userName') ?? '';
  }

  get userInitials(): string {
    return this.userName.slice(0, 2).toUpperCase();
  }

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {}

  @HostListener('window:resize')
  onResize() {
    this.isMobile = window.innerWidth < 768;
  }

  toggleSidebar() {}

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      this.isFullscreen = true;
    } else {
      document.exitFullscreen();
      this.isFullscreen = false;
    }
  }

  toggleLangDropdown() {
    this.showLangDropdown = !this.showLangDropdown;
    this.showProfileDropdown = false;
  }

  setLanguage(code: string) {
    this.currentLang = code;
    this.isRtl = code === 'ar';
    this.showLangDropdown = false;
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
  }

  toggleProfileDropdown() {
    this.showProfileDropdown = !this.showProfileDropdown;
    this.showLangDropdown = false;
  }

  closeProfileDropdown() {
    this.showProfileDropdown = false;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.lang-container')) this.showLangDropdown = false;
    if (!target.closest('.profile-container')) this.showProfileDropdown = false;
  }
}
