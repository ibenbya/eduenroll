import { Component, inject, signal, effect, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { DatabaseService, Registration } from './database.service';
import { MatIconModule } from '@angular/material/icon';
import * as d3 from 'd3';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink, RouterLinkActive],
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
          <button (click)="scrollToRegistrations()" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all outline-none">
            <mat-icon>people</mat-icon> Inscriptions
          </button>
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
            <h1 class="text-4xl font-serif mb-2">Tableau de Bord</h1>
            <p class="text-stone-500">Bienvenue, {{ userEmail() }}</p>
          </div>
          <div class="flex gap-4">
            <button (click)="exportData()" class="px-6 py-3 bg-white border border-stone-200 rounded-xl font-medium flex items-center gap-2 hover:bg-stone-50 transition-all">
              <mat-icon>file_download</mat-icon> Exporter Tableau
            </button>
            <button (click)="logout()" class="px-6 py-3 bg-rose-50 text-rose-600 rounded-xl font-bold flex items-center gap-2 hover:bg-rose-100 transition-all">
              <mat-icon>logout</mat-icon> Déconnexion
            </button>
          </div>
        </header>

        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div class="bg-white p-4 rounded-2xl shadow-sm border border-black/5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
                <mat-icon class="text-xl">group</mat-icon>
              </div>
              <p class="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Total Inscrits</p>
            </div>
            <h3 class="text-2xl font-bold text-blue-900">{{ registrations().length }}</h3>
          </div>
          <div class="bg-white p-4 rounded-2xl shadow-sm border border-black/5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 bg-amber-50 text-amber-700 rounded-xl flex items-center justify-center shrink-0">
                <mat-icon class="text-xl">pending_actions</mat-icon>
              </div>
              <p class="text-stone-400 text-[10px] uppercase tracking-widest font-bold">En attente</p>
            </div>
            <h3 class="text-2xl font-bold text-amber-700">{{ pendingCount() }}</h3>
          </div>
          <div class="bg-white p-4 rounded-2xl shadow-sm border border-black/5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
                <mat-icon class="text-xl">verified</mat-icon>
              </div>
              <p class="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Validées</p>
            </div>
            <h3 class="text-2xl font-bold text-blue-700">{{ validatedCount() }}</h3>
          </div>
          <div class="bg-white p-4 rounded-2xl shadow-sm border border-black/5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 bg-purple-50 text-purple-700 rounded-xl flex items-center justify-center shrink-0">
                <mat-icon class="text-xl">today</mat-icon>
              </div>
              <p class="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Aujourd'hui</p>
            </div>
            <h3 class="text-2xl font-bold text-purple-700">{{ todayCount() }}</h3>
          </div>
        </div>

        <!-- Charts Section -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div class="bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            <h3 class="text-xl font-serif mb-8">Répartition par Cycle</h3>
            <div #pieChart class="flex justify-center"></div>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            <h3 class="text-xl font-serif mb-8">Inscriptions par Mois (Cycle)</h3>
            <div #lineChart class="w-full h-64"></div>
          </div>
        </div>

        <!-- Table Section -->
        <div id="registrations-table" class="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
          <div class="p-8 border-b border-stone-100 space-y-6">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h3 class="text-xl font-serif">Liste des Inscriptions</h3>
              <div class="flex flex-wrap gap-2">
                @for (c of cycles; track c) {
                  <button (click)="filterCycle.set(c)" 
                    [class.bg-blue-900]="filterCycle() === c"
                    [class.text-white]="filterCycle() === c"
                    class="px-4 py-2 rounded-lg text-sm font-medium border border-stone-200 transition-all hover:border-blue-500">
                    {{ c }}
                  </button>
                }
                <button (click)="filterCycle.set('Tous')" 
                  [class.bg-blue-900]="filterCycle() === 'Tous'"
                  [class.text-white]="filterCycle() === 'Tous'"
                  class="px-4 py-2 rounded-lg text-sm font-medium border border-stone-200 transition-all">
                  Tous
                </button>
              </div>
            </div>

            <div class="flex flex-col md:flex-row gap-4">
              <div class="flex-1 relative">
                <mat-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">search</mat-icon>
                <input 
                  [value]="searchTerm()"
                  (input)="searchTerm.set($any($event.target).value)"
                  type="text" 
                  placeholder="Rechercher par nom ou téléphone..." 
                  class="w-full pl-12 pr-6 py-3 rounded-xl border border-stone-100 bg-stone-50 focus:bg-white focus:border-blue-500 outline-none transition-all"
                >
              </div>
              <div class="flex items-center gap-3">
                <span class="text-sm text-stone-500 whitespace-nowrap">Afficher :</span>
                <select 
                  [value]="pageSize()"
                  (change)="pageSize.set(+$any($event.target).value)"
                  class="px-4 py-3 rounded-xl border border-stone-100 bg-stone-50 outline-none focus:border-blue-500 transition-all text-sm"
                >
                  <option [value]="10">10</option>
                  <option [value]="50">50</option>
                  <option [value]="100">100</option>
                </select>
              </div>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left">
              <thead class="bg-stone-50 border-y border-stone-100">
                <tr>
                  <th class="px-8 py-4 text-xs uppercase tracking-widest font-semibold text-stone-400">Étudiant & Parent</th>
                  <th class="px-8 py-4 text-xs uppercase tracking-widest font-semibold text-stone-400">Niveau / Cycle</th>
                  <th class="px-8 py-4 text-xs uppercase tracking-widest font-semibold text-stone-400">Date</th>
                  <th class="px-8 py-4 text-xs uppercase tracking-widest font-semibold text-stone-400">Statut</th>
                  <th class="px-8 py-4 text-xs uppercase tracking-widest font-semibold text-stone-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                @for (reg of paginatedRegistrations(); track reg.id) {
                  <tr class="hover:bg-stone-50 transition-all">
                    <td class="px-8 py-4">
                      <div class="font-bold text-blue-900">{{ reg.lastName }} {{ reg.firstName }}</div>
                      <div class="text-xs text-stone-500 font-medium">Parent: {{ reg.parentName }}</div>
                      <div class="text-[10px] text-stone-400">{{ reg.parentPhone }}</div>
                    </td>
                    <td class="px-8 py-4">
                      <div class="font-semibold text-sm">{{ reg.level }}</div>
                      <div class="text-[10px] uppercase text-stone-400 tracking-wider">{{ reg.cycle }}</div>
                    </td>
                    <td class="px-8 py-4 text-sm text-stone-500">
                      {{ reg.createdAt.toDate() | date:'dd/MM/yyyy' }}
                    </td>
                    <td class="px-8 py-4">
                      <span [class.bg-amber-100]="reg.status === 'En attente'"
                            [class.text-amber-700]="reg.status === 'En attente'"
                            [class.bg-green-100]="reg.status === 'Validée'"
                            [class.text-green-700]="reg.status === 'Validée'"
                            class="px-3 py-1 rounded-full text-xs font-medium">
                        {{ reg.status }}
                      </span>
                    </td>
                    <td class="px-8 py-4 text-right">
                      <div class="flex items-center justify-end gap-3">
                        @if (reg.status === 'En attente') {
                          <button (click)="validateStatus(reg.id)" class="px-4 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-full font-bold text-xs transition-all">
                            Valider
                          </button>
                        } @else {
                          <mat-icon class="!text-emerald-600">check_circle</mat-icon>
                        }
                        
                        <button (click)="deleteRegistration(reg.id)" class="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all" title="Supprimer">
                          <mat-icon class="text-lg">delete</mat-icon>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination Controls -->
          <div class="p-8 border-t border-stone-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div class="text-sm text-stone-500">
              Affichage de {{ (currentPage() - 1) * pageSize() + 1 }} à {{ Math.min(currentPage() * pageSize(), filteredRegistrations().length) }} sur {{ filteredRegistrations().length }} inscriptions
            </div>
            
            <div class="flex items-center gap-2">
              <button 
                [disabled]="currentPage() === 1"
                (click)="currentPage.set(1)"
                class="p-2 rounded-lg border border-stone-100 hover:bg-stone-50 disabled:opacity-30 transition-all">
                <mat-icon>first_page</mat-icon>
              </button>
              <button 
                [disabled]="currentPage() === 1"
                (click)="currentPage.set(currentPage() - 1)"
                class="p-2 rounded-lg border border-stone-100 hover:bg-stone-50 disabled:opacity-30 transition-all">
                <mat-icon>chevron_left</mat-icon>
              </button>
              
              <div class="flex items-center gap-1 px-4">
                <span class="text-sm font-medium">Page {{ currentPage() }} sur {{ totalPages() }}</span>
              </div>

              <button 
                [disabled]="currentPage() === totalPages()"
                (click)="currentPage.set(currentPage() + 1)"
                class="p-2 rounded-lg border border-stone-100 hover:bg-stone-50 disabled:opacity-30 transition-all">
                <mat-icon>chevron_right</mat-icon>
              </button>
              <button 
                [disabled]="currentPage() === totalPages()"
                (click)="currentPage.set(totalPages())"
                class="p-2 rounded-lg border border-stone-100 hover:bg-stone-50 disabled:opacity-30 transition-all">
                <mat-icon>last_page</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Toast Notification -->
    @if (notification(); as n) {
      <div class="fixed bottom-8 right-8 z-[100] animate-in slide-in-from-bottom-4 fade-in duration-300">
        <div class="bg-emerald-950 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500/30">
          <mat-icon class="text-emerald-400">check_circle</mat-icon>
          <span class="font-medium">{{ n.message }}</span>
        </div>
      </div>
    }
  `
})
export class AdminDashboardComponent implements AfterViewInit, OnDestroy {
  private router = inject(Router);
  private dbService = inject(DatabaseService);
  private sub?: Subscription;

  @ViewChild('pieChart') pieChartContainer!: ElementRef;
  @ViewChild('lineChart') lineChartContainer!: ElementRef;
  private resizeObserver?: ResizeObserver;

  protected readonly Math = Math;

  scrollToRegistrations() {
    const el = document.getElementById('registrations-table');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  registrations = signal<Registration[]>([]);
  filterCycle = signal<string>('Tous');
  searchTerm = signal<string>('');
  cycles = ['Maternelle', 'Primaire', 'Collège', 'Lycée'];
  userEmail = signal(this.dbService.getCurrentUser()?.email);
  schoolName = signal('InscripOnline');

  pendingCount = signal(0);
  validatedCount = signal(0);
  todayCount = signal(0);

  pageSize = signal(10);
  currentPage = signal(1);

  filteredRegistrations = signal<Registration[]>([]);
  paginatedRegistrations = signal<Registration[]>([]);
  totalPages = signal(1);
  notification = signal<{ message: string } | null>(null);

  constructor() {
    effect(() => {
      const regs = this.registrations();
      const cycleFilter = this.filterCycle();
      const search = this.searchTerm().toLowerCase();

      // 1. Filter by cycle and search term
      const filtered = regs.filter(r => {
        const matchesCycle = cycleFilter === 'Tous' || r.cycle === cycleFilter;
        const matchesSearch = !search ||
          r.firstName.toLowerCase().includes(search) ||
          r.lastName.toLowerCase().includes(search) ||
          r.parentPhone.includes(search);
        return matchesCycle && matchesSearch;
      });

      this.filteredRegistrations.set(filtered);

      // 2. Handle Pagination
      const size = this.pageSize();
      const total = Math.ceil(filtered.length / size) || 1;
      this.totalPages.set(total);

      // Reset to page 1 if search/filter reduces results
      if (this.currentPage() > total) {
        this.currentPage.set(1);
      }

      const start = (this.currentPage() - 1) * size;
      this.paginatedRegistrations.set(filtered.slice(start, start + size));

      // 3. Stats (always based on full list or filtered?) 
      // User likely wants stats on full list.
      this.pendingCount.set(regs.filter(r => r.status === 'En attente').length);
      this.validatedCount.set(regs.filter(r => r.status === 'Validée').length);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      this.todayCount.set(regs.filter(r => r.createdAt?.toDate() >= today).length);

      if (regs.length > 0) {
        setTimeout(() => this.renderCharts(), 100);
      }
    });

    // Handle window resize to update charts
    if (typeof window !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.registrations().length > 0) {
          this.renderCharts();
        }
      });
    }
  }

  ngAfterViewInit() {
    this.loadData();
    if (this.resizeObserver) {
      if (this.pieChartContainer) this.resizeObserver.observe(this.pieChartContainer.nativeElement);
      if (this.lineChartContainer) this.resizeObserver.observe(this.lineChartContainer.nativeElement);
    }
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    this.resizeObserver?.disconnect();
  }

  loadData() {
    this.sub = this.dbService.getRegistrations().subscribe(data => {
      this.registrations.set(data);
    });
    
    // Listen to settings for dynamic admin title
    this.dbService.settings$.subscribe(settings => {
      if (settings && settings.name) {
        this.schoolName.set(settings.name);
      }
    });
  }

  async validateStatus(id: string) {
    if (confirm('Voulez-vous vraiment valider cette inscription ?')) {
      try {
        await this.dbService.updateRegistrationStatus(id, 'Validée');
        this.showNotification('Inscription validée avec succès !');
      } catch (e) {
        console.error(e);
      }
    }
  }

  async deleteRegistration(id: string) {
    if (confirm('Voulez-vous vraiment supprimer cette inscription ? Cette action est irréversible.')) {
      try {
        await this.dbService.deleteRegistration(id);
        this.showNotification('Inscription supprimée avec succès.');
      } catch (e) {
        console.error(e);
      }
    }
  }

  showNotification(message: string) {
    this.notification.set({ message });
    setTimeout(() => this.notification.set(null), 3000);
  }

  async logout() {
    await this.dbService.logout();
    this.router.navigate(['/login']);
  }

  exportData() {
    const data = this.registrations();
    // Using semicolon for better French Excel compatibility
    const csvContent = "\ufeff" // Add BOM for UTF-8 Excel support
      + "Nom;Prénom;Parent;Cycle;Niveau;Statut;Date d'inscription\n"
      + data.map(r => `${r.lastName};${r.firstName};${r.parentName};${r.cycle};${r.level};${r.status};${r.createdAt?.toDate().toLocaleDateString()}`).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "inscriptions_scolaires.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  renderCharts() {
    this.renderPieChart();
    this.renderStackedBarChart();
  }

  renderPieChart() {
    if (!this.pieChartContainer) return;
    const container = d3.select(this.pieChartContainer.nativeElement);
    container.selectAll('*').remove();

    const registrations = this.registrations();
    const data = this.cycles.map(c => ({
      key: c,
      value: registrations.filter(r => r.cycle === c).length
    }));

    const rect = this.pieChartContainer.nativeElement.getBoundingClientRect();
    const width = Math.max(rect.width, 300);
    const height = 300;
    const margin = 40;
    const radius = Math.min(width, height) / 2 - margin;

    const svg = container.append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const getCycleColor = (cycle: string) => {
      const colors: Record<string, string> = {
        'Maternelle': '#fbbf24', // Ambre
        'Primaire': '#3b82f6',   // Bleu
        'Collège': '#10b981',    // Émeraude
        'Lycée': '#8b5cf6'       // Violet
      };
      return colors[cycle] || '#94a3b8';
    };

    const color = (cycle: string) => getCycleColor(cycle);

    const pie = d3.pie<{ key: string, value: number }>().value(d => d.value);
    const data_ready = pie(data);

    const radiusScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.value) || 1])
      .range([radius * 0.7, radius]);

    const arc = d3.arc<d3.PieArcDatum<{ key: string, value: number }>>()
      .innerRadius(radius * 0.4)
      .outerRadius(d => radiusScale(d.data.value));

    const tooltip = d3.select('body').append('div')
      .attr('class', 'absolute hidden bg-white p-2 rounded shadow-lg text-xs border border-stone-100 z-50 pointer-events-none');

    svg.selectAll('path')
      .data(data_ready)
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('fill', d => color(d.data.key))
      .attr('stroke', 'white')
      .style('stroke-width', '2px')
      .style('opacity', 0.9)
      .on('mouseover', (event, d) => {
        d3.select(event.currentTarget).style('opacity', 1).style('transform', 'scale(1.02)');
        const percent = ((d.data.value / registrations.length) * 100).toFixed(1);
        tooltip.style('display', 'block')
          .html(`<strong>${d.data.key}</strong>: ${d.data.value} (${percent}%)`);
      })
      .on('mousemove', (event) => {
        tooltip.style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mouseout', (event) => {
        d3.select(event.currentTarget).style('opacity', 0.9).style('transform', 'scale(1)');
        tooltip.style('display', 'none');
      });

    // Add Cycle labels with background pills
    const labelGroups = svg.selectAll('g.label-group')
      .data(data_ready)
      .enter()
      .append('g')
      .attr('class', 'label-group')
      .attr('transform', d => {
        const [x, y] = arc.centroid(d);
        // Move labels further out
        return `translate(${x * 1.8}, ${y * 1.8})`;
      });

    labelGroups.append('rect')
      .attr('x', -32)
      .attr('y', -9)
      .attr('width', 64)
      .attr('height', 18)
      .attr('rx', 9)
      .attr('fill', 'white')
      .attr('stroke', '#f1f5f9')
      .attr('stroke-width', '1px')
      .style('filter', 'drop-shadow(0 1px 2px rgba(0,0,0,0.05))');

    labelGroups.append('text')
      .text(d => d.data.key)
      .attr('dy', '0.35em')
      .style('text-anchor', 'middle')
      .style('font-size', '9px')
      .style('fill', '#475569')
      .style('font-weight', '700');

    // Add Percentages inside
    svg.selectAll('text.percent')
      .data(data_ready)
      .enter()
      .append('text')
      .attr('class', 'percent')
      .text(d => `${((d.data.value / registrations.length) * 100).toFixed(0)}%`)
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .style('text-anchor', 'middle')
      .style('font-size', '11px')
      .style('fill', 'white')
      .style('font-weight', 'bold');
  }

  renderStackedBarChart() {
    if (!this.lineChartContainer) return;
    const container = d3.select(this.lineChartContainer.nativeElement);
    container.selectAll('*').remove();

    const regs = this.registrations();

    // Moroccan School Months: Sept (8) to June (5)
    const schoolMonths = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5];
    const monthNames = ["Sept", "Oct", "Nov", "Déc", "Jan", "Fév", "Mar", "Avr", "Mai", "Juin"];

    const data = schoolMonths.map(monthIdx => {
      const counts: any = { month: monthNames[schoolMonths.indexOf(monthIdx)] };
      this.cycles.forEach(c => {
        counts[c] = regs.filter(r => r.cycle === c && r.createdAt?.toDate().getMonth() === monthIdx).length;
      });
      return counts;
    });

    const margin = { top: 40, right: 30, bottom: 40, left: 40 };
    const rect = this.lineChartContainer.nativeElement.getBoundingClientRect();
    const width = Math.max(rect.width - margin.left - margin.right, 200);
    const height = Math.max(rect.height - margin.top - margin.bottom, 150);

    const svg = container.append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const getCycleColor = (cycle: string) => {
      const colors: Record<string, string> = {
        'Maternelle': '#fbbf24',
        'Primaire': '#3b82f6',
        'Collège': '#10b981',
        'Lycée': '#8b5cf6'
      };
      return colors[cycle] || '#94a3b8';
    };

    const color = (cycle: string) => getCycleColor(cycle);

    // Legend
    const legend = svg.append('g')
      .attr('font-family', 'sans-serif')
      .attr('font-size', 10)
      .style('font-weight', 'bold')
      .attr('text-anchor', 'end')
      .selectAll('g')
      .data(this.cycles)
      .enter().append('g')
      .attr('transform', (d, i) => `translate(${width - (i * 80)}, -25)`);

    legend.append('rect')
      .attr('x', 0)
      .attr('width', 12)
      .attr('height', 12)
      .attr('rx', 3)
      .attr('fill', color);

    legend.append('text')
      .attr('x', -5)
      .attr('y', 9.5)
      .attr('dy', '0.32em')
      .text(d => d);

    const x = d3.scaleBand()
      .domain(data.map(d => d.month))
      .range([0, width])
      .padding(0.3);

    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .attr('class', 'text-stone-400');

    const totalMax = d3.max(data, d => d3.sum(this.cycles, c => d[c])) || 0;
    const y = d3.scaleLinear()
      .domain([0, totalMax + 1])
      .range([height, 0]);

    svg.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .attr('class', 'text-stone-400');

    const stackedData = d3.stack().keys(this.cycles)(data);

    svg.append('g')
      .selectAll('g')
      .data(stackedData)
      .enter().append('g')
      .attr('fill', d => color(d.key))
      .selectAll('rect')
      .data(d => d)
      .enter().append('rect')
      .attr('x', (d: any) => x(d.data.month)!)
      .attr('y', d => y(d[1]))
      .attr('height', d => y(d[0]) - y(d[1]))
      .attr('width', x.bandwidth())
      .style('opacity', 1);
  }
}
