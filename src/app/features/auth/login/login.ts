import { Component, inject, signal } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/auth/auth-service';
import { LoginInfo } from '../../../core/resources/dto/login-info';
import { FieldErrors } from '../../../shared/field-errors/field-errors';
import { longerThanThreeChars } from '../../../shared/validation';

@Component({
  selector: 'bwz-login',
  imports: [FormField, RouterLink, FieldErrors],
  templateUrl: './login.html',
  styleUrl: '../auth-form.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly model = signal<LoginInfo>({ login: '', password: '' });

  protected readonly loginForm = form(this.model, (path) => {
    longerThanThreeChars(path.login, 'Username');
    longerThanThreeChars(path.password, 'Password');
  });

  protected readonly errorMessage = signal<string | null>(null);

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.errorMessage.set(null);

    void submit(this.loginForm, async () => {
      const session = await firstValueFrom(this.auth.login(this.model()));
      if (!session) {
        this.errorMessage.set('Login failed. Please check your username and password.');
        return undefined;
      }
      await this.router.navigate(['/dashboard']); // R1.4
      return undefined;
    });
  }
}
