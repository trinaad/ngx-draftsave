import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { DraftSaveDirective, draftSignal } from 'ngx-draftsave';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, FormField, DraftSaveDirective],
  template: `
    <header>
      <h1>ngx-draftsave</h1>
      <p>Type something, then refresh. Your draft stays. Passwords are never saved.</p>
      <code>npm install ngx-draftsave</code>
      <nav>
        <a href="https://github.com/trinaad/ngx-draftsave">GitHub</a>
        <a href="https://www.npmjs.com/package/ngx-draftsave">npm</a>
      </nav>
    </header>

    <main>
      <form
        [formGroup]="reactive"
        draftSave="signup"
        #draft="draftSave"
        (submit)="$event.preventDefault()"
      >
        <h2>Reactive forms</h2>
        @if (draft.restored()) {
          <span class="badge">Draft restored</span>
        }
        <label>Name <input formControlName="name" /></label>
        <label>Password <input type="password" formControlName="password" /></label>
        <label>Message <textarea rows="4" formControlName="message"></textarea></label>
        <button type="button" (click)="draft.clear(); reactive.reset(); draft.clear()">
          Clear draft
        </button>
      </form>

      <section>
        <h2>Signal Forms</h2>
        @if (signalDraft.restored()) {
          <span class="badge">Draft restored</span>
        }
        <label>Name <input [formField]="signalForm.name" /></label>
        <label>Password <input type="password" [formField]="signalForm.password" /></label>
        <label>Message <textarea rows="4" [formField]="signalForm.message"></textarea></label>
        <button type="button" (click)="clearSignal()">Clear draft</button>
      </section>
    </main>
  `,
  styles: `
    :host {
      --bg: #f6f7fb;
      --card: #fff;
      --text: #171923;
      --muted: #667085;
      --line: #d9dce5;
      --accent: #4f46e5;
      display: block;
      min-height: 100vh;
      box-sizing: border-box;
      padding: 48px 20px;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, sans-serif;
    }
    @media (prefers-color-scheme: dark) {
      :host {
        --bg: #0f1117;
        --card: #181b24;
        --text: #eef0f6;
        --muted: #9aa1b2;
        --line: #2d3140;
        --accent: #6d66f0;
        color-scheme: dark;
      }
    }
    header {
      text-align: center;
      margin-bottom: 32px;
    }
    h1 {
      margin: 0;
      font-size: 2.4rem;
    }
    h2 {
      margin: 0;
      font-size: 1.15rem;
    }
    p {
      color: var(--muted);
    }
    code {
      display: inline-block;
      padding: 8px 14px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--card);
    }
    nav {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: 14px;
    }
    a {
      color: var(--accent);
      font-weight: 600;
    }
    main {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    form,
    section {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 24px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: var(--card);
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.9rem;
      color: var(--muted);
    }
    input,
    textarea {
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: transparent;
      color: var(--text);
      font: inherit;
      resize: vertical;
    }
    input:focus,
    textarea:focus {
      outline: 2px solid var(--accent);
      border-color: transparent;
    }
    button {
      margin-top: auto;
      padding: 11px;
      border: 0;
      border-radius: 8px;
      background: var(--accent);
      color: #fff;
      font: inherit;
      cursor: pointer;
    }
    .badge {
      align-self: flex-start;
      padding: 4px 10px;
      border-radius: 99px;
      background: var(--accent);
      color: #fff;
      font-size: 0.8rem;
    }
  `,
})
export class App {
  reactive = new FormGroup({
    name: new FormControl(''),
    password: new FormControl(''),
    message: new FormControl(''),
  });

  model = signal({ name: '', password: '', message: '' });
  signalForm = form(this.model);
  signalDraft = draftSignal(this.model, 'signal-signup');

  clearSignal() {
    this.model.set({ name: '', password: '', message: '' });
    this.signalDraft.clear();
  }
}
