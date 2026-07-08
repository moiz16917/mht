import { LucideIconInput } from '@lucide/angular';
import { IsActiveMatchOptions } from '@angular/router';

export interface AppNavItem {
    label?: string;
    icon?: LucideIconInput;
    routerLink?: string[];
    url?: string;
    target?: string;
    items?: AppNavItem[];
    separator?: boolean;
    visible?: boolean;
    disabled?: boolean;
    styleClass?: string;
    routerLinkActiveOptions?: IsActiveMatchOptions;
    command?: (event: { originalEvent: Event; item: AppNavItem }) => void;
    badgeClass?: string;
}
