import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';

export interface LayoutConfig {
    preset?: string;
    primary?: string;
    surface?: string | undefined | null;
    darkTheme?: boolean;
    menuMode?: string;
}

interface LayoutState {
    staticMenuDesktopInactive?: boolean;
    overlayMenuActive?: boolean;
    configSidebarVisible?: boolean;
    staticMenuMobileActive?: boolean;
    menuHoverActive?: boolean;
}

export interface MenuChangeEvent {
    key: string;
    routeEvent?: boolean;
}

@Injectable({
    providedIn: 'root',
})
export class LayoutService {
    private readonly router = inject(Router);

    /* ─── Config & State signals ──────────────────── */

    readonly layoutConfig = signal<LayoutConfig>({
        preset: 'Aura',
        primary: 'emerald',
        surface: null,
        darkTheme: false,
        menuMode: 'overlay',
    });

    readonly layoutState = signal<LayoutState>({
        staticMenuDesktopInactive: false,
        overlayMenuActive: false,
        configSidebarVisible: false,
        staticMenuMobileActive: false,
        menuHoverActive: false,
    });

    /* ─── Derived ─────────────────────────────────── */

    readonly isDarkTheme = computed(() => this.layoutConfig().darkTheme);
    readonly isOverlay = computed(() => this.layoutConfig().menuMode === 'overlay');
    readonly isSidebarActive = computed(
        () =>
            this.layoutState().overlayMenuActive ||
            this.layoutState().staticMenuMobileActive,
    );
    readonly getPrimary = computed(() => this.layoutConfig().primary);
    readonly getSurface = computed(() => this.layoutConfig().surface);
    readonly transitionComplete = signal(false);

    /* ─── Event signals (replacing Subjects) ──────── */

    /** Tracks route navigation end events as a signal. */
    readonly navigationEnd = toSignal(
        this.router.events.pipe(filter((e) => e instanceof NavigationEnd)),
    );

    /** Broadcasts the latest menu state change. */
    private readonly _menuChange = signal<MenuChangeEvent | null>(null);
    readonly menuChange = this._menuChange.asReadonly();

    /** Bumped on every menu reset to trigger effects. */
    private readonly _resetCount = signal(0);
    readonly resetCount = this._resetCount.asReadonly();

    /** Bumped when the overlay menu is opened. */
    private readonly _overlayToggle = signal(0);
    readonly overlayToggle = this._overlayToggle.asReadonly();

    /* ─── Dark mode ───────────────────────────────── */

    private firstApply = true;

    constructor() {
        // Reactively apply the dark class whenever layoutConfig changes
        effect(() => {
            const config = this.layoutConfig();
            untracked(() => this.applyDarkMode(config));
        });
    }

    private applyDarkMode(config: LayoutConfig): void {
        if (this.firstApply) {
            // Initial apply — no transition, just set the class
            this.firstApply = false;
            document.documentElement.classList.toggle('app-dark', !!config.darkTheme);
            return;
        }

        // Subsequent changes — use View Transition API if available
        if ((document as any).startViewTransition) {
            const transition = (document as any).startViewTransition(() => {
                document.documentElement.classList.toggle('app-dark', !!config.darkTheme);
            });
            transition.ready
                .then(() => this.onTransitionEnd())
                .catch(() => {});
        } else {
            document.documentElement.classList.toggle('app-dark', !!config.darkTheme);
            this.onTransitionEnd();
        }
    }

    private onTransitionEnd() {
        this.transitionComplete.set(true);
        setTimeout(() => this.transitionComplete.set(false));
    }

    /* ─── Menu ────────────────────────────────────── */

    onMenuToggle() {
        const state = this.layoutState();

        if (this.isOverlay()) {
            this.layoutState.update((prev) => ({
                ...prev,
                overlayMenuActive: !state.overlayMenuActive,
            }));

            if (!state.overlayMenuActive) {
                this._overlayToggle.update((c) => c + 1);
            }
        }

        if (this.isDesktop()) {
            this.layoutState.update((prev) => ({
                ...prev,
                staticMenuDesktopInactive: !state.staticMenuDesktopInactive,
            }));
        } else {
            this.layoutState.update((prev) => ({
                ...prev,
                staticMenuMobileActive: !state.staticMenuMobileActive,
            }));

            if (!state.staticMenuMobileActive) {
                this._overlayToggle.update((c) => c + 1);
            }
        }
    }

    onMenuStateChange(event: MenuChangeEvent) {
        this._menuChange.set(event);
    }

    reset() {
        this._resetCount.update((c) => c + 1);
    }

    /* ─── Helpers ─────────────────────────────────── */

    isDesktop(): boolean {
        return window.innerWidth > 991;
    }

    isMobile(): boolean {
        return !this.isDesktop();
    }
}
