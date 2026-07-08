import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { LogService } from './core/services';
import { SecurityService } from './shared/services';
import { PrimeNG } from 'primeng/config';
import { filter, map } from 'rxjs';

import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  providers: [MessageService],
})
export class App implements OnInit {

  private swUpdate = inject(SwUpdate);
  private logservice = inject(LogService);
  private securityService = inject(SecurityService);
  private primeng = inject(PrimeNG);
  private messageService = inject(MessageService);
  // private router = inject(Router);

  ngOnInit(): void {
    this.primeng.ripple.set(true);
    this.checkForUpdates();
    this.loginfn();
  }


  loginfn() {

    this.securityService.init();

    if (!this.securityService.isLoggedIn()) {
      // this.router.navigate(['/login']);
    }

    this.logservice.message.subscribe({
      next: (v) => {
        this.showMessage(v);
      }
    });
  }

  showMessage(message: any) {
    this.messageService.clear();
    this.messageService.add(message);
  }

  public checkForUpdates(): void {
    this.swUpdate.versionUpdates.
      pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'),
        map(evt => ({
          type: 'UPDATE_AVAILABLE',
          current: evt.currentVersion,
          available: evt.latestVersion,
        }))).subscribe(() => {
          document.location.reload();
        });
  }

}
