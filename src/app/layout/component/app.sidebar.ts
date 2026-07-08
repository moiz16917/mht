import { ChangeDetectionStrategy, Component, ElementRef, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
    LucideBuilding2,
    LucideChevronDown,
    LucideClock,
    LucideLandmark,
    LucideLayoutDashboard,
    LucideLogOut,
    LucideReceipt,
    LucideShip,
    LucideUsers,
    provideLucideIcons,
} from '@lucide/angular';
import { RippleModule } from 'primeng/ripple';
import { AppMenu } from './app.menu';
import { SecurityService } from '../../shared/services';

@Component({
    selector: 'app-sidebar',
    imports: [AppMenu, RippleModule, LucideLogOut],
    providers: [
        provideLucideIcons(
            LucideLayoutDashboard,
            LucideShip,
            LucideLandmark,
            LucideBuilding2,
            LucideUsers,
            LucideChevronDown,
            LucideClock,
            LucideLogOut,
            LucideReceipt,
        ),
    ],
    template: `
        <aside class="layout-sidebar" aria-label="Main navigation">
            <div class="layout-sidebar-inner">
                <!-- Brand header with gradient -->
                <header
                    class="relative -mx-5 -mt-4 mb-5 overflow-hidden rounded-t-xl bg-linear-to-br from-emerald-600 via-emerald-600 to-emerald-700 px-5 pt-5 pb-4 shadow-lg dark:from-emerald-700 dark:via-emerald-800 dark:to-emerald-900"
                >
                    <!-- Decorative dot pattern overlay -->
                    <svg
                        class="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rotate-45 text-white/5"
                        viewBox="0 0 80 80"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle cx="8" cy="8" r="2" fill="currentColor" />
                        <circle cx="24" cy="8" r="2" fill="currentColor" />
                        <circle cx="40" cy="8" r="2" fill="currentColor" />
                        <circle cx="56" cy="8" r="2" fill="currentColor" />
                        <circle cx="72" cy="8" r="2" fill="currentColor" />
                        <circle cx="8" cy="24" r="2" fill="currentColor" />
                        <circle cx="24" cy="24" r="2" fill="currentColor" />
                        <circle cx="40" cy="24" r="2" fill="currentColor" />
                        <circle cx="56" cy="24" r="2" fill="currentColor" />
                        <circle cx="72" cy="24" r="2" fill="currentColor" />
                        <circle cx="8" cy="40" r="2" fill="currentColor" />
                        <circle cx="24" cy="40" r="2" fill="currentColor" />
                        <circle cx="40" cy="40" r="2" fill="currentColor" />
                        <circle cx="56" cy="40" r="2" fill="currentColor" />
                        <circle cx="72" cy="40" r="2" fill="currentColor" />
                    </svg>

                    <div class="relative flex items-center gap-3">
                        <!-- Logo mark -->
                        <div
                            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm"
                        >
                            <svg
                                class="h-5 w-5 text-white"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                                <polyline points="9 22 9 12 15 12 15 22" />
                            </svg>
                        </div>
                        <div>
                            <span class="block text-[15px] font-bold leading-tight tracking-tight text-white">
                                MHT
                            </span>
                            <span
                                class="block mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/60"
                            >
                                Operations
                            </span>
                        </div>
                    </div>
                </header>

                <!-- Navigation -->
                <nav class="layout-sidebar-nav" aria-label="Application pages">
                    <app-menu />
                </nav>

                <!-- Footer with user info & logout -->
                <footer
                    class="mt-auto pt-3 border-t border-slate-200/70 dark:border-slate-700/50 space-y-2"
                >
                    @if (userName()) {
                        <div class="flex items-center gap-2.5 px-3 py-2">
                            <div
                                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                            >
                                {{ userName()!.charAt(0).toUpperCase() }}
                            </div>
                            <div class="min-w-0 flex-1">
                                <p
                                    class="truncate text-sm font-semibold text-slate-800 dark:text-slate-200"
                                >
                                    {{ userName() }}
                                </p>
                            </div>
                        </div>
                    }

                    <button
                        type="button"
                        class="layout-sidebar-logout"
                        pRipple
                        (click)="logout()"
                        aria-label="Log out"
                    >
                        <svg
                            lucideLogOut
                            class="layout-menuitem-icon text-slate-400 dark:text-slate-500"
                            [size]="18"
                            aria-hidden="true"
                        />
                        <span class="text-sm font-medium text-slate-600 dark:text-slate-400">
                            Logout
                        </span>
                    </button>
                </footer>
            </div>
        </aside>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppSidebar {
    readonly el = inject(ElementRef);
    private readonly router = inject(Router);
    private readonly securityService = inject(SecurityService);

    readonly userName = computed(() => this.securityService.tokenVm()?.name ?? null);

    logout(): void {
        this.securityService.logout();
        this.router.navigate(['/login']);
    }
}
