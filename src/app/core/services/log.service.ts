import { Injectable } from '@angular/core';
import { Subject } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class LogService {

  message = new Subject<unknown>();


  // constructor(
  // ) { }

  success(message: string) {
    this.message.next({ severity: 'success', summary: message, escape: true });
    // this.message.next({ severity: 'success', summary: 'Success', detail: message });
  }

  error(message: string) {
    this.message.next({ severity: 'error', summary: message });
    // this.message.next({ severity: 'error', detail: message, escape: true });
    // this.message.next({ severity: 'error', summary: 'Error', detail: message });
  }

}

