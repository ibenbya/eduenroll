import { Routes } from '@angular/router';
import { RegistrationFormComponent } from './registration-form';
import { AdminLoginComponent } from './admin-login';
import { AdminDashboardComponent } from './admin-dashboard';
import { SettingsComponent } from './settings';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', component: RegistrationFormComponent },
  { path: 'login', component: AdminLoginComponent },
  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: 'admin/settings',
    component: SettingsComponent,
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: '' }
];
