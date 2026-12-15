import { Component, input } from '@angular/core';
import { ValidationError } from '@angular/forms/signals';

/**
 * Renders the validation messages of a single form field. The host element is
 * always present so inputs can reference it via `aria-describedby`.
 */
@Component({
  selector: 'bwz-field-errors',
  host: { class: 'field-errors', 'aria-live': 'polite' },
  template: `
    @if (show()) {
      @for (error of errors(); track error.kind) {
        <span class="field-error">{{ error.message ?? 'Invalid value.' }}</span>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      min-height: 1.25rem;
    }
    .field-error {
      display: block;
      color: var(--color-danger);
      font-size: 0.875rem;
    }
  `,
})
export class FieldErrors {
  readonly errors = input.required<readonly ValidationError[]>();
  readonly show = input(false);
}
