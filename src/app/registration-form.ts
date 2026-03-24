import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DatabaseService } from './database.service';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-registration-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="min-h-screen bg-stone-50 flex flex-col lg:flex-row font-sans">
      <!-- Illustration Side -->
      <div class="lg:w-2/5 relative overflow-hidden bg-blue-950 flex items-center justify-center p-12 lg:p-20">
        <div class="absolute inset-0">
          <img src="form-bg.jpg" alt="Background" class="w-full h-full object-cover">
          <div class="absolute inset-0 bg-blue-950/70"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-blue-950 via-transparent to-transparent"></div>
        </div>
        
        <div class="relative z-10 text-white space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
          @if (schoolLogo()) {
            <div class="bg-white/10 p-3 rounded-2xl backdrop-blur-md border border-white/20 inline-block drop-shadow-lg mb-4">
              <img [src]="schoolLogo()" alt="Logo de l'école" class="max-h-16 md:max-h-24 object-contain">
            </div>
          }
          
          <div class="block">
            <div class="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-sm font-medium border border-white/20">
              <span class="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
              Inscriptions Ouvertes
            </div>
          </div>
          
          <h1 class="text-4xl lg:text-6xl font-serif italic leading-tight text-white">
            L'Excellence <br>
            <span class="text-orange-500">Dès le Premier Pas.</span>
          </h1>
          
          <p class="text-xl font-light opacity-90 leading-relaxed max-w-md">
            Offrez à votre enfant un environnement d'apprentissage stimulant et bienveillant pour l'année scolaire 2026-2027.
          </p>
          
          <div class="pt-8 flex flex-col gap-6">
            <div class="flex items-center gap-4 group">
              <div class="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:bg-orange-500/20 transition-all duration-500">
                <mat-icon class="text-orange-400">verified</mat-icon>
              </div>
              <div>
                <h4 class="font-medium text-lg">Programme Accrédité</h4>
                <p class="text-sm opacity-60">Suivi pédagogique personnalisé</p>
              </div>
            </div>
            <div class="flex items-center gap-4 group">
              <div class="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:bg-orange-500/20 transition-all duration-500">
                <mat-icon class="text-orange-400">groups</mat-icon>
              </div>
              <div>
                <h4 class="font-medium text-lg">Corps Enseignant Qualifié</h4>
                <p class="text-sm opacity-60">Experts en pédagogie moderne</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Form Side -->
      <div class="lg:w-3/5 p-6 lg:px-20 lg:py-12 flex items-center justify-center bg-white">
        <div class="w-full max-w-2xl">
          @if (submitted()) {
            <div class="text-center space-y-8 animate-in zoom-in-95 duration-500">
              <div class="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <mat-icon class="text-5xl">check_circle</mat-icon>
              </div>
              <div class="space-y-4">
                <h2 class="text-4xl font-serif">Demande Reçue !</h2>
                <p class="text-stone-500 text-lg max-w-sm mx-auto">
                  Merci pour votre confiance. Notre équipe pédagogique examinera votre dossier et vous contactera sous 48h.
                </p>
              </div>
              <div class="pt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <button (click)="reset()" class="px-8 py-4 bg-blue-900 text-white rounded-2xl font-medium hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/10">
                  Faire une autre inscription
                </button>
                <button (click)="downloadReceipt()" class="px-8 py-4 bg-stone-100 text-stone-600 rounded-2xl font-medium hover:bg-stone-200 transition-all flex items-center gap-2">
                  <mat-icon>file_download</mat-icon>
                  Télécharger le reçu
                </button>
              </div>
            </div>
          } @else {
            <div class="mb-5 space-y-1">
              <h2 class="text-4xl font-serif">Formulaire d'Admission</h2>
              <p class="text-stone-400 text-lg">Inscrivez votre enfant en quelques minutes.</p>
            </div>

            <form [formGroup]="regForm" (ngSubmit)="onSubmit()" class="space-y-6">
              <!-- Section Étudiant -->
               <section class="space-y-4 border border-stone-200 rounded-3xl p-5 md:p-6 bg-white shadow-sm">
                <div class="flex items-center gap-3 text-blue-900 mb-2">
                  <mat-icon class="text-xl">person</mat-icon>
                  <h3 class="font-medium text-lg">Informations de l'Enfant</h3>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-1.5 group">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500 group-focus-within:text-blue-600 transition-colors">Nom de famille</label>
                    <input formControlName="lastName" type="text" placeholder="Ex: Bennani" class="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all placeholder:text-stone-400">
                  </div>
                  <div class="space-y-1.5 group">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500 group-focus-within:text-blue-600 transition-colors">Prénom</label>
                    <input formControlName="firstName" type="text" placeholder="Ex: Yassine" class="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all placeholder:text-stone-400">
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-1.5 group">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500 group-focus-within:text-blue-600 transition-colors">Date de Naissance</label>
                    <input formControlName="birthDate" type="date" class="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all">
                  </div>
                  <div class="space-y-1.5">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500">Genre</label>
                    <div class="flex gap-2 p-1 bg-stone-50 rounded-2xl border border-stone-200">
                      <button type="button" (click)="regForm.get('gender')?.setValue('Male')" 
                        [class.bg-blue-600]="regForm.get('gender')?.value === 'Male'" 
                        [class.text-white]="regForm.get('gender')?.value === 'Male'" 
                        [class.shadow-md]="regForm.get('gender')?.value === 'Male'" 
                        [class.bg-white]="regForm.get('gender')?.value !== 'Male'"
                        class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all">Garçon</button>
                      <button type="button" (click)="regForm.get('gender')?.setValue('Female')" 
                        [class.bg-blue-600]="regForm.get('gender')?.value === 'Female'" 
                        [class.text-white]="regForm.get('gender')?.value === 'Female'" 
                        [class.shadow-md]="regForm.get('gender')?.value === 'Female'" 
                        [class.bg-white]="regForm.get('gender')?.value !== 'Female'"
                        class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all">Fille</button>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Section Scolarité -->
              <section class="space-y-4 border border-stone-200 rounded-3xl p-5 md:p-6 bg-white shadow-sm">
                <div class="flex items-center gap-3 text-blue-900 mb-2">
                  <mat-icon class="text-xl">school</mat-icon>
                  <h3 class="font-medium text-lg">Cycle Scolaire Souhaité</h3>
                </div>
                
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                  @for (c of cycles; track c) {
                    <button type="button" 
                      (click)="onCycleSelect(c)"
                      [class.ring-2]="regForm.get('cycle')?.value === c"
                      [class.ring-blue-500]="regForm.get('cycle')?.value === c"
                      [class.bg-blue-50]="regForm.get('cycle')?.value === c"
                      class="px-3 py-3 rounded-2xl border border-stone-100 text-center transition-all hover:bg-stone-50">
                      <div class="text-sm font-semibold" [class.text-blue-700]="regForm.get('cycle')?.value === c">{{ c }}</div>
                    </button>
                  }
                </div>

                @if (regForm.get('cycle')?.value) {
                  <div class="mt-4 animate-in slide-in-from-top-2 duration-300">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500 mb-3 block">Niveau Scolaire</label>
                    <div class="flex flex-wrap gap-2">
                      @for (level of currentLevels(); track level) {
                        <button type="button" 
                          (click)="regForm.get('level')?.setValue(level)"
                          [class.bg-blue-900]="regForm.get('level')?.value === level"
                          [class.text-white]="regForm.get('level')?.value === level"
                          [class.bg-stone-100]="regForm.get('level')?.value !== level"
                          class="px-3 py-1.5 rounded-xl text-xs font-medium transition-all hover:bg-stone-200">
                          {{ level }}
                        </button>
                      }
                    </div>
                  </div>
                }
              </section>

              <!-- Section Contact -->
              <section class="space-y-4 border border-stone-200 rounded-3xl p-5 md:p-6 bg-white shadow-sm">
                <div class="flex items-center gap-3 text-blue-900 mb-2">
                  <mat-icon class="text-xl">contact_phone</mat-icon>
                  <h3 class="font-medium text-lg">Contact des Parents</h3>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-1.5 group">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500 group-focus-within:text-blue-600 transition-colors">Nom Complet du Parent / Tuteur</label>
                    <div class="relative">
                      <mat-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-xl">account_circle</mat-icon>
                      <input formControlName="parentName" type="text" placeholder="Ex: Ahmed Bennani" class="w-full pl-11 pr-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all placeholder:text-stone-400">
                    </div>
                  </div>
                  <div class="space-y-1.5 group">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500 group-focus-within:text-blue-600 transition-colors">Téléphone de contact</label>
                    <div class="relative">
                      <mat-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-xl">phone</mat-icon>
                      <input formControlName="parentPhone" type="tel" placeholder="+212 600 000 000" class="w-full pl-11 pr-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all placeholder:text-stone-400">
                    </div>
                  </div>
                  <div class="space-y-1.5 group md:col-span-2">
                    <label class="text-[10px] uppercase tracking-widest font-semibold text-stone-500 group-focus-within:text-blue-600 transition-colors">Adresse de Résidence</label>
                    <input formControlName="address" type="text" placeholder="Quartier, Ville" class="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all placeholder:text-stone-400">
                  </div>
                </div>
              </section>

              <div class="pt-6">
                <button type="submit" 
                  [disabled]="regForm.invalid || loading()"
                  class="w-full bg-blue-900 text-white py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-blue-950 transition-all shadow-xl shadow-blue-900/10 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95">
                  @if (loading()) {
                    <mat-icon class="animate-spin">sync</mat-icon> Traitement en cours...
                  } @else {
                    <span>Confirmer l'Inscription</span>
                    <mat-icon class="text-orange-400">arrow_forward</mat-icon>
                  }
                </button>
                <p class="text-center text-xs text-stone-400 mt-4">
                  En soumettant ce formulaire, vous acceptez nos conditions de confidentialité.
                </p>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class RegistrationFormComponent {
  private fb = inject(FormBuilder);
  public dbService = inject(DatabaseService);

  schoolLogo = signal<string | null>(null);

  ngOnInit() {
    this.dbService.settings$.subscribe(settings => {
      if (settings && settings.logo) {
        this.schoolLogo.set(settings.logo);
      }
    });
  }

  regForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    parentName: ['', [Validators.required, Validators.maxLength(200)]],
    birthDate: ['', Validators.required],
    gender: ['Male', Validators.required],
    address: ['', [Validators.required, Validators.maxLength(500)]],
    parentPhone: ['', [Validators.required, Validators.maxLength(20)]],
    cycle: ['Primaire', Validators.required],
    level: ['', Validators.required]
  });

  cycles = ['Maternelle', 'Primaire', 'Collège', 'Lycée'];
  levelsMapping: any = {
    'Maternelle': ['Petite Section', 'Moyenne Section', 'Grande Section'],
    'Primaire': ['1ère Année', '2ème Année', '3ème Année', '4ème Année', '5ème Année', '6ème Année'],
    'Collège': ['1ère Année Collège', '2ème Année Collège', '3ème Année Collège'],
    'Lycée': ['Tronc commun', '1e année Bac Ex', '1e année Bac Maths', '1e année Bac Eco', '2e année Bac SVT', '2e année Bac PC', '2e année Bac Maths B', '2e année Bac Eco']
  };

  currentLevels = signal<string[]>(this.levelsMapping['Primaire']);

  onCycleSelect(cycle: string) {
    this.regForm.get('cycle')?.setValue(cycle);
    this.currentLevels.set(this.levelsMapping[cycle]);
    this.regForm.get('level')?.setValue(''); // Reset level when cycle changes
  }
  loading = signal(false);
  submitted = signal(false);

  async onSubmit() {
    if (this.regForm.invalid) return;

    this.loading.set(true);
    try {
      await this.dbService.addRegistration({
        ...this.regForm.value,
        status: 'En attente'
      });
      this.submitted.set(true);
    } catch (e) {
      console.error('Error adding registration: ', e);
    } finally {
      this.loading.set(false);
    }
  }

  reset() {
    this.regForm.reset({
      gender: 'Male',
      cycle: 'Primaire'
    });
    this.submitted.set(false);
  }

  downloadReceipt() {
    const doc = new jsPDF();
    const data = this.regForm.value;
    const schoolName = this.dbService.currentSettings?.name || 'EduEnroll';

    const logoData = this.dbService.currentSettings?.logo;

    if (logoData) {
      // Left side background (White)
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, 75, 40, 'F');
      
      // Right side background (Blue)
      doc.setFillColor(30, 58, 138); // bg-blue-900
      doc.rect(75, 0, 135, 40, 'F');
    } else {
      // Full background (Blue)
      doc.setFillColor(30, 58, 138); // bg-blue-900
      doc.rect(0, 0, 210, 40, 'F');
    }
    
    // Header text styling
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);

    // Try to add logo
    if (logoData) {
      try {
        const format = logoData.substring(11, logoData.indexOf(";base64")).toUpperCase();
        const imgType = (format === 'JPEG' || format === 'PNG' || format === 'JPG') ? format : 'PNG';
        
        // Get image proportions
        const props = doc.getImageProperties(logoData);
        const aspect = props.width / props.height;
        
        // Define maximum bounding box for the white area
        const maxWidth = 65; // almost full width of the 75px area
        const maxHeight = 30; // 40px height - 10px margin
        
        let targetWidth = maxWidth;
        let targetHeight = maxWidth / aspect;
        
        if (targetHeight > maxHeight) {
          targetHeight = maxHeight;
          targetWidth = maxHeight * aspect;
        }
        
        // Center vertically and horizontally in the white box (width: 75, height: 40)
        const xOffset = (75 - targetWidth) / 2;
        const yOffset = (40 - targetHeight) / 2;
        
        doc.addImage(logoData, imgType, xOffset, yOffset, targetWidth, targetHeight, undefined, 'FAST');
        
        // Place text on the right side
        doc.text(schoolName, 142.5, 20, { align: "center" });
        doc.setFontSize(14);
        doc.setFont("helvetica", "normal");
        doc.text("Reçu de Demande d'Inscription", 142.5, 30, { align: "center" });
      } catch (e) {
        console.error("Failed to add logo to PDF", e);
        doc.text(schoolName, 105, 20, { align: "center" });
        doc.setFontSize(14);
        doc.setFont("helvetica", "normal");
        doc.text("Reçu de Demande d'Inscription", 105, 30, { align: "center" });
      }
    } else {
      doc.text(schoolName, 105, 20, { align: "center" });
      doc.setFontSize(14);
      doc.setFont("helvetica", "normal");
      doc.text("Reçu de Demande d'Inscription", 105, 30, { align: "center" });
    }

    // Reset text color for body
    doc.setTextColor(0, 0, 0);

    const today = new Date().toLocaleDateString('fr-FR');
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.text(`Date de demande : ${today}`, 20, 50);

    let startY = 70;
    
    // Child Info
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(20, 20, 20);
    doc.text("Informations de l'Enfant", 20, startY);
    
    doc.setLineWidth(0.5);
    doc.setDrawColor(200, 200, 200);
    doc.line(20, startY + 2, 190, startY + 2);

    startY += 12;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Nom de famille : ${data.lastName}`, 20, startY);
    doc.text(`Prénom : ${data.firstName}`, 110, startY);
    
    startY += 10;
    doc.text(`Date de Naissance : ${data.birthDate}`, 20, startY);
    doc.text(`Genre : ${data.gender === 'Male' ? 'Garçon' : 'Fille'}`, 110, startY);

    // Schooling Info
    startY += 25;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Scolarité", 20, startY);
    doc.line(20, startY + 2, 190, startY + 2);

    startY += 12;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Cycle Scolaire : ${data.cycle}`, 20, startY);
    doc.text(`Niveau : ${data.level}`, 110, startY);

    // Contact Info
    startY += 25;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Contact des Parents", 20, startY);
    doc.line(20, startY + 2, 190, startY + 2);

    startY += 12;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Nom du Parent/Tuteur : ${data.parentName}`, 20, startY);
    doc.text(`Téléphone : ${data.parentPhone}`, 110, startY);
    
    startY += 10;
    doc.text(`Adresse : ${data.address}`, 20, startY);

    // Footer message
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("Ceci est un document confirmant la réception de votre demande d'inscription.", 105, 270, { align: "center" });
    doc.text("Il ne vaut pas acceptation définitive. Notre équipe vous contactera dans les 48h.", 105, 275, { align: "center" });

    // Save
    doc.save(`Reçu-Inscription-${data.lastName.toUpperCase()}-${data.firstName}.pdf`);
  }
}
