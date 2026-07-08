import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { StyleClassModule } from 'primeng/styleclass';
import {
    LucideMenu,
    LucideMoon,
    LucideSun,
    LucideMaximize,
    LucideMinimize,
    LucideEllipsisVertical,
    LucideLogOut,
} from '@lucide/angular';
import { LayoutService } from '../service/layout.service';
import { SecurityService } from '../../shared/services';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [
        RouterModule,
        StyleClassModule,
        LucideMenu,
        LucideMoon,
        LucideSun,
        LucideMaximize,
        LucideMinimize,
        LucideEllipsisVertical,
        LucideLogOut,
    ],
    template: `
        <div class="layout-topbar">
            <div class="layout-topbar-logo-container">
                <button
                    class="layout-menu-button layout-topbar-action"
                    (click)="layoutService.onMenuToggle()"
                    aria-label="Toggle menu"
                >
                    <svg lucideMenu />
                </button>
                <a class="layout-topbar-logo" routerLink="/" aria-label="MHT home">
                    <!-- MHT brand mark: upward-trending chart arrow -->
                    <svg
                        width="28"
                        height="28"
                        viewBox="0 0 28 28"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                    >
                        <rect
                            width="28"
                            height="28"
                            rx="6"
                            fill="var(--primary-color)"
                        />
                        <path
                            d="M6 19L11 12L15 15L22 7"
                            stroke="white"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                        <path
                            d="M17 7H22V12"
                            stroke="white"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                    <span class="font-semibold tracking-tight">MHT</span>
                </a>
            </div>

            <div class="layout-topbar-actions">
                <div class="layout-config-menu">
                    <button
                        type="button"
                        class="layout-topbar-action"
                        (click)="toggleDarkMode()"
                        aria-label="Toggle theme"
                    >
                        @if (layoutService.isDarkTheme()) {
                            <svg lucideMoon />
                        } @else {
                            <svg lucideSun />
                        }
                    </button>
                    <button
                        type="button"
                        class="layout-topbar-action"
                        (click)="toggleFullscreen()"
                        aria-label="Toggle fullscreen"
                    >
                        @if (!isFullscreen()) {
                            <svg lucideMaximize />
                        } @else {
                            <svg lucideMinimize />
                        }
                    </button>
                </div>

                <button
                    class="layout-topbar-menu-button layout-topbar-action"
                    pStyleClass="@next"
                    enterFromClass="hidden"
                    enterActiveClass="animate-scalein"
                    leaveToClass="hidden"
                    leaveActiveClass="animate-fadeout"
                    [hideOnOutsideClick]="true"
                    aria-label="More actions"
                >
                    <svg lucideEllipsisVertical />
                </button>

                <div class="layout-topbar-menu hidden lg:block">
                    <div class="layout-topbar-menu-content">
                        <button type="button" class="layout-topbar-action" (click)="logout()">
                                <svg lucideLogOut/>
                                <span>Logout</span>
                            </button>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export class AppTopbar {
    isFullscreen = signal(false);

    private readonly securityService = inject(SecurityService);
    private readonly router = inject(Router);

    readonly userName = computed(() => this.securityService.tokenVm()?.name ?? null);

    constructor(public layoutService: LayoutService) {
        document.addEventListener('fullscreenchange', () => {
            this.isFullscreen.set(!!document.fullscreenElement);
        });
    }

    toggleDarkMode() {
        this.layoutService.layoutConfig.update((state) => ({
            ...state,
            darkTheme: !state.darkTheme,
        }));
    }

    logout(): void {
        this.securityService.logout();
        this.router.navigate(['/login']);
    }

    async toggleFullscreen() {
        if (!this.isFullscreen()) {
            const elem = document.documentElement as any;
            if (elem.requestFullscreen) await elem.requestFullscreen();
            else if (elem.webkitRequestFullscreen) await elem.webkitRequestFullscreen();
            else if (elem.msRequestFullscreen) await elem.msRequestFullscreen();
            this.isFullscreen.set(true);
        } else {
            if (document.exitFullscreen) await document.exitFullscreen();
            else if ((document as any).webkitExitFullscreen)
                await (document as any).webkitExitFullscreen();
            else if ((document as any).msExitFullscreen)
                await (document as any).msExitFullscreen();
            this.isFullscreen.set(false);
        }
    }
}
