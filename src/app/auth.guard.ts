import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { DatabaseService } from './database.service';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const dbService = inject(DatabaseService);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true; // Allow rendering on server, client will re-check
  }

  if (dbService.getCurrentUser()) {
    return true;
  } else {
    router.navigate(['/login']);
    return false;
  }
};
