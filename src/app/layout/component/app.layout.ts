import {
    Component,
    DestroyRef,
    Renderer2,
    effect,
    inject,
    untracked,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppTopbar } from './app.topbar';
import { AppSidebar } from './app.sidebar';
import { LayoutService } from '../service/layout.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [AppTopbar, AppSidebar, RouterModule],
    template: `
        <div class="layout-wrapper" [class]="containerClass()">
            <app-topbar></app-topbar>
            <app-sidebar></app-sidebar>
            <div class="layout-main-container">
                <div class="layout-main">
                    <router-outlet></router-outlet>
                </div>
            </div>
            <div class="layout-mask animate-fadein"></div>
        </div>
    `,
})
export class AppLayout {
    private readonly layoutService = inject(LayoutService);
    private readonly renderer = inject(Renderer2);
    // private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);

    private menuOutsideClickListener: (() => void) | null = null;

    constructor() {
        // React to overlay menu opening — set up outside-click listener
        effect(() => {
            this.layoutService.overlayToggle(); // track as dependency
            untracked(() => this.setupOutsideClickListener());
        });

        // React to route changes — hide the menu
        effect(() => {
            this.layoutService.navigationEnd(); // track as dependency
            untracked(() => this.hideMenu());
        });

        // Cleanup on destroy
        this.destroyRef.onDestroy(() => {
            this.removeOutsideClickListener();
            this.unblockBodyScroll();
        });
    }

    private setupOutsideClickListener(): void {
        if (this.menuOutsideClickListener) return;

        if (this.layoutService.layoutState().staticMenuMobileActive) {
            this.blockBodyScroll();
        }

        this.menuOutsideClickListener = this.renderer.listen(
            'document',
            'click',
            (event: MouseEvent) => {
                if (this.isOutsideClicked(event)) {
                    this.hideMenu();
                }
            },
        );
    }

    private removeOutsideClickListener(): void {
        this.menuOutsideClickListener?.();
        this.menuOutsideClickListener = null;
    }

    private isOutsideClicked(event: MouseEvent): boolean {
        const sidebarEl = document.querySelector('.layout-sidebar');
        const topbarEl = document.querySelector('.layout-menu-button');
        const target = event.target as Node;

        return !(
            sidebarEl?.isSameNode(target) ||
            sidebarEl?.contains(target) ||
            topbarEl?.isSameNode(target) ||
            topbarEl?.contains(target)
        );
    }

    private hideMenu(): void {
        this.layoutService.layoutState.update((prev) => ({
            ...prev,
            overlayMenuActive: false,
            staticMenuMobileActive: false,
            menuHoverActive: false,
        }));

        this.removeOutsideClickListener();
        this.unblockBodyScroll();
    }

    private blockBodyScroll(): void {
        document.body.classList.add('blocked-scroll');
    }

    private unblockBodyScroll(): void {
        document.body.classList.remove('blocked-scroll');
    }

    protected containerClass() {
        const config = this.layoutService.layoutConfig();
        const state = this.layoutService.layoutState();

        return {
            'layout-overlay': config.menuMode === 'overlay',
            'layout-static': config.menuMode === 'static',
            'layout-static-inactive':
                state.staticMenuDesktopInactive &&
                config.menuMode === 'static',
            'layout-overlay-active': state.overlayMenuActive,
            'layout-mobile-active': state.staticMenuMobileActive,
        };
    }
}
