import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../environments/environment';

export interface Registration {
  id: string;
  firstName: string;
  lastName: string;
  parentName: string;
  birthDate: string;
  gender: string;
  address: string;
  parentPhone: string;
  cycle: string;
  level: string;
  status: string;
  createdAt: { toDate: () => Date };
  createdAtDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private readonly AUTH_KEY = 'eduenroll_user';
  private platformId = inject(PLATFORM_ID);
  private supabase: SupabaseClient;

  private registrationsSubject = new BehaviorSubject<Registration[]>([]);
  private currentUserSubject = new BehaviorSubject<{ email: string } | null>(null);
  private settingsSubject = new BehaviorSubject<any>({ name: 'InscripOnline', year: '2026/2027', email: 'contact@inscrip.online' });

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
    
    if (isPlatformBrowser(this.platformId)) {
      this.loadSettings();
      this.loadInitialData();
      this.checkAuth();
    }
  }

  private async loadSettings() {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      const { data, error } = await this.supabase
        .from('settings')
        .select('*')
        .maybeSingle();

      if (!error && data) {
        this.settingsSubject.next(data);
      }
    } catch (e) {
      console.error('Error loading settings', e);
    }
  }

  private async loadInitialData() {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      const { data, error } = await this.supabase
        .from('registrations')
        .select('*')
        .order('createdAt', { ascending: false });

      if (error) {
        console.error('Error fetching data from Supabase', error);
        return;
      }

      const formattedData = data.map((r: any) => ({
        ...r,
        createdAt: { toDate: () => new Date(r.createdAt || Date.now()) }
      }));
      
      this.registrationsSubject.next(formattedData);
    } catch (e) {
      console.error('Error in loadInitialData', e);
      this.registrationsSubject.next([]);
    }
  }

  private checkAuth() {
    if (!isPlatformBrowser(this.platformId)) return;

    const user = localStorage.getItem(this.AUTH_KEY);
    if (user) {
      this.currentUserSubject.next(JSON.parse(user));
    }
  }

  getRegistrations(): Observable<Registration[]> {
    return this.registrationsSubject.asObservable();
  }

  async addRegistration(data: any): Promise<void> {
    const newReg = {
      firstName: data.firstName,
      lastName: data.lastName,
      parentName: data.parentName,
      birthDate: data.birthDate,
      gender: data.gender,
      address: data.address,
      parentPhone: data.parentPhone,
      cycle: data.cycle,
      level: data.level,
      status: 'En attente'
    };

    const { data: insertedData, error } = await this.supabase
      .from('registrations')
      .insert([newReg])
      .select()
      .single();

    if (error) {
      console.error('Error adding registration', error);
      throw error;
    }

    // Update local state
    const formattedReg: Registration = {
      ...insertedData,
      createdAt: { toDate: () => new Date(insertedData.createdAt) }
    };
    
    const registrations = this.registrationsSubject.value;
    this.registrationsSubject.next([formattedReg, ...registrations]);
  }

  async updateRegistrationStatus(id: string, status: string): Promise<void> {
    const { error } = await this.supabase
      .from('registrations')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error('Error updating status', error);
      throw error;
    }

    // Update local state
    const registrations = this.registrationsSubject.value;
    const updated = registrations.map(r =>
      r.id === id ? { ...r, status } : r
    );
    this.registrationsSubject.next(updated);
  }
  
  async deleteRegistration(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('registrations')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting registration', error);
      throw error;
    }

    // Update local state
    const registrations = this.registrationsSubject.value;
    const updated = registrations.filter(r => r.id !== id);
    this.registrationsSubject.next(updated);
  }

  // Settings
  get settings$() {
    return this.settingsSubject.asObservable();
  }

  get currentSettings() {
    return this.settingsSubject.value;
  }

  async updateSettings(settingsData: any): Promise<void> {
    const { error } = await this.supabase
      .from('settings')
      .upsert({ id: 1, ...settingsData });

    if (error) {
      console.error('Error updating settings', error);
      throw error;
    }
    
    this.settingsSubject.next({ ...this.settingsSubject.value, ...settingsData });
  }

  // Auth
  getCurrentUser() {
    return this.currentUserSubject.value;
  }

  get currentUser$() {
    return this.currentUserSubject.asObservable();
  }

  async login(user: string, pass: string) {
    if (user === 'admin' && pass === 'Admin@@inscription') {
      const userData = { email: user };
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem(this.AUTH_KEY, JSON.stringify(userData));
      }
      this.currentUserSubject.next(userData);
      return userData;
    }
    throw new Error('Identifiants incorrects');
  }

  async logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.AUTH_KEY);
    }
    this.currentUserSubject.next(null);
  }

  // seedData() removed as we use Supabase database
}
