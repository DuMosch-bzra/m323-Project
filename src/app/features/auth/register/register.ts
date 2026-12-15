import { Component, inject, signal } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/auth/auth-service';
import { RegistrationInfo } from '../../../core/resources/dto/registration-info';
import { FieldErrors } from '../../../shared/field-errors/field-errors';
import { longerThanThreeChars } from '../../../shared/validation';

@Component({
  selector: 'bwz-register',
  imports: [FormField, RouterLink, FieldErrors],
  templateUrl: './register.html',
  styleUrl: '../auth-form.scss',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // R1.5: first name, last name, username and password
  private readonly model = signal<RegistrationInfo>({
    firstname: '',
    lastname: '',
    login: '',
    password: '',
  });

  // R1.7: every input must be longer than three characters
  protected readonly registerForm = form(this.model, (path) => {
    longerThanThreeChars(path.firstname, 'First name');
    longerThanThreeChars(path.lastname, 'Last name');
    longerThanThreeChars(path.login, 'Username');
    longerThanThreeChars(path.password, 'Password');
  });

  protected readonly errorMessage = signal<string | null>(null);

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.errorMessage.set(null);

    void submit(this.registerForm, async () => {
      try {
        const session = await firstValueFrom(this.auth.register(this.model()));
        if (!session) {
          this.errorMessage.set('Your account was created, but the automatic login failed.');
          return undefined;
        }
        await this.router.navigate(['/dashboard']); // R1.8
      } catch {
        this.errorMessage.set('Registration failed. The username might already be taken.');
      }
      return undefined;
    });
  }
}
