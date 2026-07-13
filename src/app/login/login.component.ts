import { Component, ElementRef, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SecurityService } from '../shared/services/security.service';
import { LogService } from '../core/services';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, InputTextModule, ButtonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {

  private elRef = inject(ElementRef);
  private router = inject(Router);
  private securityService = inject(SecurityService);
  private logService = inject(LogService);  
  form = new FormGroup({
    userId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnInit(): void {
    let user = window.localStorage.getItem('u');
    if (user) {
      this.form.controls.userId.setValue(user);
      window.localStorage.removeItem('u');
    }

    let pwd = window.localStorage.getItem('p');
    if (pwd) {
      this.form.controls.password.setValue(pwd);
      window.localStorage.removeItem('p');
    }
  }
submit() {
    if (this.form.invalid) {
      return;
    }

    // Naye backend ke mutabiq credentials object banaya
    const credentials = {
      username: this.form.controls.userId.value.toUpperCase().trim(),
      password: this.form.controls.password.value
    };

    // Yahan '(credentials as any)' lagane se TypeScript ka type error khatam ho jayega
    this.securityService.login(credentials as any).subscribe({
      next: (res: any) => {
        // .NET se aaya hua username read karke localStorage mein lock kiya
        const loggedInUser = res?.username || credentials.username;
        localStorage.setItem('username', loggedInUser);
        
        if (this.securityService.setCurrentUser) {
          this.securityService.setCurrentUser(loggedInUser);
        }

        this.logService.success(`Welcome ${loggedInUser}`);

        // Direct dashboard par navigation
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.log(error);
        this.logService.error('Login failed. Please check your network or credentials.');
      },
    });
  }

  nextControl(val: number) {
    if (this.form.valid) {
      this.submit();
      return;
    }

    if (val === 2) {
      this.controlFocus(0);
      return;
    }
    this.controlFocus(val);
  }

  controlFocus(val: number) {
    const inputs = this.elRef.nativeElement.getElementsByTagName('input');
    if (inputs && inputs[val]) { 
      inputs[val].focus();
      inputs[val].select();
    }
  }
}