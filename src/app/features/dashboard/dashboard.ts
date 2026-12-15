import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

import { AuthService } from '../../core/auth/auth-service';
import { AccountResource } from '../../core/resources/account-resource';
import { NewPayment } from './new-payment/new-payment';

@Component({
  selector: 'bwz-dashboard',
  imports: [CurrencyPipe, NewPayment],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly auth = inject(AuthService);
  private readonly accountResource = inject(AccountResource);

  protected readonly displayName = this.auth.displayName;

  /** Current account and balance, (re)loaded whenever the token changes. */
  protected readonly account = rxResource({
    params: () => this.auth.token() ?? undefined,
    stream: ({ params: token }) => this.accountResource.getCurrentBalance(token),
  });

  protected onTransferred(): void {
    this.account.reload();
  }
}
