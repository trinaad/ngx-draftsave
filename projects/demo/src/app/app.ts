import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { draftSignal } from 'ngx-draftsave';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <h2>Signal form test</h2>
    <input placeholder="Name" [formField]="signupForm.name" />
    <input type="password" placeholder="Password" [formField]="signupForm.password" />
    <textarea placeholder="Message" [formField]="signupForm.message"></textarea>
    <button (click)="draft.clear()">Clear draft</button>
    @if (draft.restored()) {
      <p>Draft restored</p>
    }
  `,
})
export class App {
  model = signal({ name: '', password: '', message: '' });
  signupForm = form(this.model);
  draft = draftSignal(this.model, 'signal-signup');
}
