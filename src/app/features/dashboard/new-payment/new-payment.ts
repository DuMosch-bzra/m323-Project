import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormField, form, min, required, submit } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/auth/auth-service';
import { AccountBalance } from '../../../core/resources/dto/account-balance';
import { TransactionConfirmation } from '../../../core/resources/dto/transaction-confirmation';
import { TransactionResource } from '../../../core/resources/transaction-resource';
import { FieldErrors } from '../../../shared/field-errors/field-errors';

/** Smallest amount that may be transferred, in CHF (R2.3). */
export const MIN_AMOUNT = 0.05;

interface PaymentModel {
  readonly target: string;
  readonly amount: number | null;
}

const emptyPayment = (): PaymentModel => ({ target: '', amount: null });

/** Pure helper turning a backend error into a message for the user. */
const toErrorMessage = (error: unknown): string =>
  error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
    ? `The payment failed: ${error.error.message}`
    : 'The payment failed. Please check the account number and your balance.';

@Component({
  selector: 'bwz-new-payment',
  imports: [CurrencyPipe, FormField, FieldErrors],
  templateUrl: './new-payment.html',
  styleUrl: './new-payment.scss',
})
export class NewPayment {
  private readonly auth = inject(AuthService);
  private readonly transactionResource = inject(TransactionResource);

  readonly account = input.required<AccountBalance>();
  readonly transferred = output<TransactionConfirmation>();

  private readonly model = signal<PaymentModel>(emptyPayment());

  protected readonly paymentForm = form(this.model, (path) => {
    required(path.target, { message: 'Please specify the target account number.' });
    required(path.amount, { message: 'Please specify the amount.' });
    min(path.amount, MIN_AMOUNT, { message: 'The amount must be at least CHF 0.05.' });
  });

  protected readonly confirmedAmount = computed(() => Math.abs(this.confirmation()?.amount ?? 0));
  protected readonly confirmation = signal<TransactionConfirmation | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.confirmation.set(null);
    this.errorMessage.set(null);

    void submit(this.paymentForm, async () => {
      const { target, amount } = this.model();
      try {
        const result = await firstValueFrom(
          this.transactionResource.transfer(this.auth.token() ?? '', {
            target: target.trim(),
            amount: amount ?? 0,
          }),
        );
        this.confirmation.set(result); // R2.4
        this.paymentForm().reset(emptyPayment());
        this.transferred.emit(result);
      } catch (error) {
        this.errorMessage.set(toErrorMessage(error));
      }
      return undefined;
    });
  }
}
