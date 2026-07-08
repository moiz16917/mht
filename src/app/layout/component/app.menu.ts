import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppMenuitem } from './app.menuitem';
import { AppNavItem } from './app-menu.model';

export const APP_NAV_ITEMS: AppNavItem[] = [
    {
        label: 'Dashboard',
        items: [
            {
                label: 'Sale Dashboard',
                icon: 'layout-dashboard',
                routerLink: ['/dashboard'],
            }
        ],
    },
];

@Component({
    selector: 'app-menu',
    imports: [AppMenuitem],
    template: `
        <ul class="layout-menu">
            @for (item of items; track item.label; let i = $index) {
                <li app-menuitem [item]="item" [index]="i" [root]="true"></li>
            }
        </ul>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppMenu {
    readonly items = APP_NAV_ITEMS;
}
