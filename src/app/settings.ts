import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DatabaseService } from './database.service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-stone-50 flex">
      <!-- Sidebar -->
      <aside class="w-64 bg-[#1e3a8a] text-white flex flex-col p-6 hidden lg:flex">
        <div class="flex items-center gap-3 mb-12">
          <div class="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
            <mat-icon>app_registration</mat-icon>
          </div>
          <span class="text-xl font-bold tracking-wide">{{ schoolName() }}</span>
        </div>

        <nav class="flex-1 space-y-2">
          <a routerLink="/admin/dashboard" routerLinkActive="bg-white/10" [routerLinkActiveOptions]="{exact: true}" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all outline-none">
            <mat-icon>dashboard</mat-icon> Dashboard
          </a>
          <a routerLink="/admin/dashboard" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all outline-none">
            <mat-icon>people</mat-icon> Inscriptions
          </a>
          <a routerLink="/admin/settings" routerLinkActive="bg-white/10" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all outline-none">
            <mat-icon>settings</mat-icon> Paramètres
          </a>
          <div class="pt-4 mt-4 border-t border-white/10">
            <a href="/inscription/" target="_blank" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all outline-none">
              <mat-icon>open_in_new</mat-icon> Formulaire Public
            </a>
          </div>
        </nav>

        <button (click)="logout()" class="flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:bg-white/5 transition-all mt-auto">
          <mat-icon>logout</mat-icon> Déconnexion
        </button>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 p-8 lg:p-12 overflow-y-auto">
        <header class="flex justify-between items-center mb-12">
          <div>
            <h1 class="text-4xl font-serif mb-2">Paramètres du Système</h1>
            <p class="text-stone-500">Configurez les informations de votre établissement.</p>
          </div>
        </header>

        <div class="max-w-4xl space-y-8">
          <!-- School Info -->
          <div class="bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            <div class="flex items-center gap-3 mb-8 text-blue-900">
              <mat-icon>business</mat-icon>
              <h3 class="text-xl font-medium">Informations de l'Établissement</h3>
            </div>

            <form [formGroup]="schoolForm" class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2 group md:col-span-2">
                <label class="text-xs uppercase tracking-widest font-bold text-stone-400">Logo de l'École</label>
                <div class="flex items-center gap-4">
                  <div class="w-20 h-20 rounded-2xl border-2 border-dashed border-stone-200 flex items-center justify-center overflow-hidden bg-stone-50 p-2">
                    <img *ngIf="logoPreview()" [src]="logoPreview()" alt="Logo" class="w-full h-full object-contain">
                    <mat-icon *ngIf="!logoPreview()" class="text-stone-300">image</mat-icon>
                  </div>
                  <input type="file" accept="image/*" (change)="onLogoSelect($event)" class="text-sm file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-[#1e3a8a] file:text-white hover:file:bg-blue-800 outline-none cursor-pointer">
                </div>
              </div>
              <div class="space-y-2 group md:col-span-2">
                <label class="text-xs uppercase tracking-widest font-bold text-stone-400">Nom de l'École</label>
                <input formControlName="name" type="text" class="w-full px-6 py-4 rounded-2xl border border-stone-100 bg-stone-50 focus:bg-white focus:border-blue-500 outline-none transition-all">
              </div>
              <div class="space-y-2 group">
                <label class="text-xs uppercase tracking-widest font-bold text-stone-400">Année Scolaire</label>
                <select formControlName="year" class="w-full px-6 py-4 rounded-2xl border border-stone-100 bg-stone-50 focus:bg-white focus:border-blue-500 outline-none transition-all">
                  <option>2026/2027</option>
                  <option>2027/2028</option>
                </select>
              </div>
              <div class="space-y-2 group">
                <label class="text-xs uppercase tracking-widest font-bold text-stone-400">Email de Contact</label>
                <input formControlName="email" type="email" class="w-full px-6 py-4 rounded-2xl border border-stone-100 bg-stone-50 focus:bg-white focus:border-blue-500 outline-none transition-all">
              </div>
            </form>
          </div>

          <div class="bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            <div class="flex items-center gap-3 mb-8 text-blue-900">
              <mat-icon>event</mat-icon>
              <h3 class="text-xl font-medium">Période d'Inscription</h3>
            </div>

            <div class="flex items-center justify-between p-6 bg-blue-50 rounded-2xl border border-blue-100">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center">
                  <mat-icon>check</mat-icon>
                </div>
                <div>
                  <h4 class="font-medium">Inscriptions Ouvertes</h4>
                  <p class="text-sm text-blue-700">La page d'inscription est actuellement visible par le public.</p>
                </div>
              </div>
              <button class="px-6 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all">
                Fermer
              </button>
            </div>
          </div>

          <div class="flex justify-end gap-4">
            <button class="px-8 py-4 bg-stone-100 text-stone-600 rounded-2xl font-medium hover:bg-stone-200 transition-all">
              Annuler les modifications
            </button>
            <button (click)="save()" class="px-8 py-4 bg-[#1e3a8a] text-white rounded-2xl font-medium hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/10 flex items-center gap-2">
              <mat-icon *ngIf="saving()" class="animate-spin">sync</mat-icon>
              {{ saving() ? 'Enregistrement...' : 'Enregistrer les modifications' }}
            </button>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class SettingsComponent {
  router = inject(Router);
  private fb = inject(FormBuilder);
  private dbService = inject(DatabaseService);

  saving = signal(false);
  schoolName = signal('InscripOnline');
  logoPreview = signal<string | null>(null);

  schoolForm = this.fb.group({
    name: [this.dbService.currentSettings.name || 'InscripOnline Academy', Validators.required],
    year: [this.dbService.currentSettings.year || '2026/2027', Validators.required],
    email: [this.dbService.currentSettings.email || 'contact@inscrip.online', [Validators.required, Validators.email]],
    logo: [this.dbService.currentSettings.logo || null]
  });

  ngOnInit() {
    this.dbService.settings$.subscribe(settings => {
      if (settings) {
        this.schoolName.set(settings.name);
        if (settings.logo) this.logoPreview.set(settings.logo);
        this.schoolForm.patchValue({
          name: settings.name,
          year: settings.year,
          email: settings.email,
          logo: settings.logo
        }, { emitEvent: false });
      }
    });
  }
  
  onLogoSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const base64 = e.target.result;
        this.logoPreview.set(base64);
        this.schoolForm.patchValue({ logo: base64 });
      };
      reader.readAsDataURL(file);
    }
  }

  async save() {
    if (this.schoolForm.invalid) return;
    this.saving.set(true);
    try {
      await this.dbService.updateSettings(this.schoolForm.value);
    } catch (e) {
      console.error('Error saving settings', e);
    } finally {
      this.saving.set(false);
    }
  }

  async logout() {
    await this.dbService.logout();
    this.router.navigate(['/admin/login']);
  }
}
