import { DestroyRef, Directive, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroupDirective } from '@angular/forms';

const SENSITIVE = /password|passwd|secret|token|card_?number|cvv|^(otp|pin)$/i;

@Directive({
  selector: '[formGroup][draftSave]',
  standalone: true,
  exportAs: 'draftSave',
  host: { '(window:pagehide)': 'flush()' },
})
export class DraftSaveDirective implements OnInit {
  @Input({ alias: 'draftSave', required: true }) key!: string;
  @Input('draftExclude') exclude: string[] = [];
  @Input('draftDebounce') debounce = 500;
  @Input('draftExpiryDays') expiryDays = 7;
  @Input('draftStorage') storage: 'local' | 'session' = 'local';
  @Input('draftClearOnSubmit') clearOnSubmit = true;

  /** True when a saved draft was put back into the form. */
  readonly restored = signal(false);

  private form = inject(FormGroupDirective);
  private destroyRef = inject(DestroyRef);
  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    this.restore();

    this.form.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.save(), this.debounce);
    });

    this.form.ngSubmit.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      // A submitted form that was reset is VALID only if it has no required fields.
      if (this.clearOnSubmit && !this.form.form.invalid) this.clear();
    });

    this.destroyRef.onDestroy(() => this.flush());
  }

  /** Saves immediately if a save is still waiting. */
  flush() {
    if (this.timer !== undefined) this.save();
  }

  /** Removes the saved draft. */
  clear() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.restored.set(false);
    try {
      this.store().removeItem(this.key);
    } catch {}
  }

  private save() {
    clearTimeout(this.timer);
    this.timer = undefined;
    try {
      const data = JSON.stringify({ time: Date.now(), value: this.form.form.value }, (k, v) =>
        SENSITIVE.test(k) || this.exclude.includes(k) ? undefined : v,
      );
      this.store().setItem(this.key, data);
    } catch {}
  }

  private restore() {
    try {
      const raw = this.store().getItem(this.key);
      if (!raw) return;
      const { time, value } = JSON.parse(raw) ?? {};
      if (!Number.isFinite(time) || typeof value !== 'object' || !value || Array.isArray(value)) {
        return this.clear();
      }
      if (Date.now() - time > this.expiryDays * 86_400_000) return this.clear();
      this.form.form.patchValue(value);
      this.restored.set(true);
    } catch {}
  }

  private store(): Storage {
    return this.storage === 'session' ? sessionStorage : localStorage;
  }
}
