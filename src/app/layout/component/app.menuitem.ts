import {
    ChangeDetectionStrategy,
    Component,
    HostBinding,
    Input,
    effect,
    inject,
    signal,
    untracked,
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RippleModule } from 'primeng/ripple';
import { LucideChevronDown, LucideDynamicIcon } from '@lucide/angular';
import { LayoutService } from '../service/layout.service';
import { AppNavItem } from './app-menu.model';

@Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: '[app-menuitem]',
    imports: [RouterModule, RippleModule, LucideDynamicIcon, LucideChevronDown],
    template: `
        <ng-container>
            @if (root && item.visible !== false) {
                <div class="layout-menuitem-root-text">{{ item.label }}</div>
            }

            @if ((!item.routerLink || item.items) && item.visible !== false) {
                <a
                    [attr.href]="item.url"
                    (click)="itemClick($event)"
                    [class]="item.styleClass"
                    [attr.target]="item.target"
                    class="layout-menuitem-link"
                    tabindex="0"
                    pRipple
                >
                    @if (item.icon) {
                        <svg [lucideIcon]="item.icon" class="layout-menuitem-icon" [size]="18" />
                    }
                    <span class="layout-menuitem-text">{{ item.label }}</span>
                    @if (item.items) {
                        <svg lucideChevronDown class="layout-submenu-toggler" [size]="14" />
                    }
                </a>
            }

            @if (item.routerLink && !item.items && item.visible !== false) {
                <a
                    (click)="itemClick($event)"
                    [class]="item.styleClass"
                    [routerLink]="item.routerLink"
                    routerLinkActive="active-route"
                    [routerLinkActiveOptions]="
                        item.routerLinkActiveOptions || {
                            paths: 'exact',
                            queryParams: 'ignored',
                            matrixParams: 'ignored',
                            fragment: 'ignored',
                        }
                    "
                    [attr.target]="item.target"
                    class="layout-menuitem-link"
                    tabindex="0"
                    pRipple
                >
                    @if (item.icon) {
                        <svg [lucideIcon]="item.icon" class="layout-menuitem-icon" [size]="18" />
                    }
                    <span class="layout-menuitem-text">{{ item.label }}</span>
                </a>
            }

            @if (item.items && item.visible !== false) {
                <div
                    class="layout-submenu-wrapper text-slate-600 dark:text-slate-400"
                    [class.is-expanded]="root || active()"
                >
                    <ul class="layout-submenu">
                        @for (child of item.items; track child; let i = $index) {
                            <li
                                app-menuitem
                                [item]="child"
                                [index]="i"
                                [parentKey]="key"
                                [class]="child.badgeClass"
                            ></li>
                        }
                    </ul>
                </div>
            }
        </ng-container>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppMenuitem {
    private readonly router = inject(Router);
    private readonly layoutService = inject(LayoutService);

    @Input() item!: AppNavItem;
    @Input() index!: number;
    @Input() @HostBinding('class.layout-root-menuitem') root!: boolean;
    @Input() parentKey!: string;

    readonly active = signal(false);
    key = '';

    constructor() {
        // React to menu state changes from other items
        effect(() => {
            const value = this.layoutService.menuChange();
            if (!value) return;
            untracked(() => {
                if (value.routeEvent) {
                    this.active.set(
                        value.key === this.key ||
                            value.key.startsWith(this.key + '-'),
                    );
                } else if (
                    value.key !== this.key &&
                    !value.key.startsWith(this.key + '-')
                ) {
                    this.active.set(false);
                }
            });
        });

        // React to menu resets
        effect(() => {
            this.layoutService.resetCount(); // track as dependency
            untracked(() => this.active.set(false));
        });

        // React to route navigation
        effect(() => {
            this.layoutService.navigationEnd(); // track as dependency
            untracked(() => {
                if (this.item?.routerLink) {
                    this.updateActiveStateFromRoute();
                }
            });
        });
    }

    ngOnInit() {
        this.key = this.parentKey
            ? this.parentKey + '-' + this.index
            : String(this.index);

        if (this.item.routerLink) {
            this.updateActiveStateFromRoute();
        }
    }

    private updateActiveStateFromRoute() {
        const activeRoute = this.router.isActive(this.item.routerLink![0], {
            paths: 'exact',
            queryParams: 'ignored',
            matrixParams: 'ignored',
            fragment: 'ignored',
        });

        if (activeRoute) {
            this.layoutService.onMenuStateChange({
                key: this.key,
                routeEvent: true,
            });
        }
    }

    itemClick(event: Event) {
        if (this.item.disabled) {
            event.preventDefault();
            return;
        }

        if (this.item.command) {
            this.item.command({
                originalEvent: event,
                item: this.item,
            });
        }

        if (this.item.items) {
            this.active.update((prev) => !prev);
        }

        this.layoutService.onMenuStateChange({ key: this.key });
    }

    @HostBinding('class.active-menuitem')
    get activeClass() {
        return this.active() && !this.root;
    }
}
