import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgClass } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export type MenuItemId = 'dashboard' | 'statement' | 'transfer' | 'credit';

interface MenuItem {
  id: MenuItemId;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgFor, NgClass, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  @Input({ required: true }) active: MenuItemId = 'dashboard';
  @Input() collapsed = false;
  @Input() open = false;
  @Output() select = new EventEmitter<MenuItemId>();

  readonly items: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'grid_view' },
    { id: 'statement', label: 'Extrato', icon: 'receipt_long' },
    { id: 'transfer', label: 'Transferencia', icon: 'swap_horiz' },
    { id: 'credit', label: 'Credito', icon: 'savings' }
  ];
}
