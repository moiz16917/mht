import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./login/login.component').then(c => c.LoginComponent),
    },
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: '',
        loadComponent: () => import('./layout/component/app.layout').then(c => c.AppLayout),
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./features/sale-dashboard/sale-dashboard-page.component').then(c => c.SaleDashboardPageComponent)
            }
        ]
    },
    {
        path: '**', 
        redirectTo: 'login', 
        pathMatch: 'full'
    },
];
