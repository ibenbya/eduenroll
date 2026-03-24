import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DatabaseService } from './database.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule],
  template: `
    <div class="min-h-screen bg-stone-100 flex items-center justify-center p-6 bg-[url('https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?auto=format&fit=crop&q=80')] bg-cover bg-center">
      <div class="absolute inset-0 bg-blue-900/60 backdrop-blur-sm"></div>
      
      <div class="relative w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl p-10 shadow-2xl border border-white/20">
        <div class="w-16 h-16 bg-blue-900 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white shadow-lg">
          <mat-icon class="text-3xl">app_registration</mat-icon>
        </div>
        
        <h1 class="text-3xl font-bold text-center mb-1 text-blue-900">InscripOnline</h1>
        <p class="text-stone-500 text-center mb-8">Espace Administration</p>

        @if (error()) {
          <div class="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm flex items-center gap-3 border border-red-100 animate-shake">
            <mat-icon class="text-red-400">error_outline</mat-icon>
            <span class="font-medium">{{ error() }}</span>
          </div>
        }

        <form (submit)="login($event)" class="space-y-5">
          <div>
            <label class="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2 ml-1">Utilisateur</label>
            <div class="relative">
              <mat-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-xl">person</mat-icon>
              <input 
                type="text" 
                name="username"
                [(ngModel)]="username"
                class="w-full pl-12 pr-5 py-4 rounded-2xl border border-stone-100 bg-stone-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-sm"
                placeholder="Ex: admin"
                required
              >
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2 ml-1">Mot de passe</label>
            <div class="relative">
              <mat-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-xl">lock</mat-icon>
              <input 
                type="password" 
                name="password"
                [(ngModel)]="password"
                class="w-full pl-12 pr-5 py-4 rounded-2xl border border-stone-100 bg-stone-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-sm"
                placeholder="••••••••"
                required
              >
            </div>
          </div>
          <button 
            type="submit"
            [disabled]="loading()"
            class="w-full bg-blue-900 text-white py-4 rounded-2xl font-bold hover:bg-blue-800 transition-all disabled:opacity-50 mt-4 shadow-xl shadow-blue-900/40 flex items-center justify-center gap-2">
            @if (loading()) {
              <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Connexion...
            } @else {
              <mat-icon class="text-xl">login</mat-icon>
              Se connecter
            }
          </button>
        </form>

        <p class="mt-10 text-[10px] text-stone-400 text-center uppercase tracking-[0.2em] font-medium">
          Powered by InscripOnline Intelligence
        </p>
      </div>
    </div>
  `
})
export class AdminLoginComponent {
  private router = inject(Router);
  private dbService = inject(DatabaseService);
  loading = signal(false);
  error = signal<string | null>(null);

  username = '';
  password = '';

  async login(e: Event) {
    if (e) e.preventDefault();
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.dbService.login(this.username, this.password);
      this.router.navigate(['/admin/dashboard']);
    } catch (e: any) {
      this.error.set(e.message || 'Échec de la connexion.');
    } finally {
      this.loading.set(false);
    }
  }
}
