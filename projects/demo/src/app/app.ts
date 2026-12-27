import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DraftSaveDirective } from 'ngx-draftsave';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, DraftSaveDirective],
  template: `
    <main>
      <h1>ngx-draftsave</h1>
      <p>Type, refresh, and your draft is still here. Passwords are never saved.</p>

      <form [formGroup]="form" draftSave="signup" #draft="draftSave" (ngSubmit)="submit()">
        @if (draft.restored()) {
          <div class="note">
            Draft restored
            <button type="button" class="link" (click)="draft.clear(); form.reset(); draft.clear()">
              Discard
            </button>
          </div>
        }
        <label>Name <input formControlName="name" /></label>
        <label>Password <input type="password" formControlName="password" /></label>
        <label>Message <textarea rows="4" formControlName="message"></textarea></label>
        <button [disabled]="form.invalid">Submit</button>
        @if (sent()) {
          <div class="note">Submitted. Draft cleared.</div>
        }
      </form>
    </main>
  `,
  styles: `
    main {
      max-width: 420px;
      margin: 48px auto;
      padding: 0 16px;
      font-family: system-ui, sans-serif;
    }
    h1 {
      margin-bottom: 4px;
    }
    p {
      color: #666;
    }
    form,
    label {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    form {
      gap: 16px;
    }
    input,
    textarea {
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 8px;
      font: inherit;
    }
    button {
      padding: 12px;
      border: 0;
      border-radius: 8px;
      background: #4f46e5;
      color: #fff;
      font: inherit;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .note {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      border-radius: 8px;
      background: #eef2ff;
      color: #3730a3;
    }
    .link {
      padding: 0;
      background: none;
      color: inherit;
      text-decoration: underline;
    }
  `,
})
export class App {
  form = new FormGroup({
    name: new FormControl('', Validators.required),
    password: new FormControl(''),
    message: new FormControl(''),
  });
  sent = signal(false);

  submit() {
    this.sent.set(true);
  }
}
