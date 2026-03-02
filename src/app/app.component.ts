import { Component, DestroyRef, inject } from '@angular/core';
import { AsyncPipe, NgIf } from '@angular/common';
import { fromEvent } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BankStoreService } from './core/store/bank-store.service';
import { HeaderComponent } from './shared/components/header.component';
import { SidebarComponent, MenuItemId } from './shared/components/sidebar.component';
import { DashboardPageComponent } from './features/dashboard/dashboard-page.component';
import { StatementPageComponent } from './features/statement/statement-page.component';
import { TransferPageComponent } from './features/transfer/transfer-page.component';
import { CreditPageComponent } from './features/credit/credit-page.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    AsyncPipe,
    NgIf,
    HeaderComponent,
    SidebarComponent,
    DashboardPageComponent,
    StatementPageComponent,
    TransferPageComponent,
    CreditPageComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly store = inject(BankStoreService);
  currentView: MenuItemId = 'dashboard';
  sidebarOpen = false;
  isMobile = false;

  readonly userName$ = this.store.profile$.pipe(
    map((profile) => profile?.name ?? 'Cliente')
  );

  constructor(destroyRef: DestroyRef) {
    this.store.init();

    if (!window?.matchMedia) return;

    const media = window.matchMedia('(max-width: 900px)');
    const update = (matches: boolean) => {
      this.isMobile = matches;
      if (!matches) this.sidebarOpen = false;
    };

    update(media.matches);

    fromEvent<MediaQueryListEvent>(media, 'change')
      .pipe(
        map((event) => event.matches),
        startWith(media.matches),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe((matches) => update(matches));
  }

  selectView(view: MenuItemId): void {
    this.currentView = view;
    if (this.isMobile) {
      this.sidebarOpen = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }
}
