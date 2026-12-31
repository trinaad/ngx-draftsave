# ngx-draftsave

[![npm](https://img.shields.io/npm/v/ngx-draftsave)](https://www.npmjs.com/package/ngx-draftsave)

**[Live demo](https://trinaad.github.io/ngx-draftsave/)**

Autosave for Angular forms: **one attribute** for reactive forms, one line for Signal Forms. A page refresh no longer wipes what the user typed.

- Works with Angular 16 to 22 (Signal Forms need 21+)
- Skips password, OTP, token and CVV fields by name
- Drafts expire after 7 days by default

## Install

```bash
npm install ngx-draftsave
```

## Reactive forms

Add `DraftSaveDirective` to your component's `imports`, then:

```html
<form [formGroup]="form" draftSave="signup" (ngSubmit)="submit()"></form>
```

| Input                | Default   | What it does                      |
| -------------------- | --------- | --------------------------------- |
| `draftExclude`       | `[]`      | Field names to skip               |
| `draftDebounce`      | `500`     | Delay before saving, in ms        |
| `draftExpiryDays`    | `7`       | Days before a draft expires       |
| `draftStorage`       | `'local'` | `'local'` or `'session'`          |
| `draftClearOnSubmit` | `true`    | Clear the draft on a valid submit |

Use `#draft="draftSave"` to call `draft.clear()` or read `draft.restored()`.

## Signal Forms

```ts
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { draftSignal } from 'ngx-draftsave';

// inside your component class
model = signal({ name: '' });
signupForm = form(this.model);
draft = draftSignal(this.model, 'signup');
```

Call `this.draft.clear()` after a successful submit. `this.draft.restored()` tells you if a draft was restored.

| Option       | Default   | What it does                |
| ------------ | --------- | --------------------------- |
| `exclude`    | `[]`      | Field names to skip         |
| `debounce`   | `500`     | Delay before saving, in ms  |
| `expiryDays` | `7`       | Days before a draft expires |
| `storage`    | `'local'` | `'local'` or `'session'`    |

## Supported versions

Angular 16 to 22. Signal Forms need Angular 21 or newer.

## Good to know

- The key (`signup`) must be unique for each form.
- Fields with names like password, token, OTP or CVV are not saved. Exclude any other sensitive field yourself.
- Drafts are stored unencrypted in the browser.
- For reactive forms, if your API call can fail, set `[draftClearOnSubmit]="false"` and call `draft.clear()` on success.
- Added `FormArray` rows are not recreated on restore.
