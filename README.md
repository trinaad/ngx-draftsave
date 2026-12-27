# ngx-draftsave

[![npm](https://img.shields.io/npm/v/ngx-draftsave)](https://www.npmjs.com/package/ngx-draftsave)

Autosave drafts for Angular reactive forms. One attribute, and a refresh no longer wipes the form.

## Install

```bash
npm install ngx-draftsave
```

## Use

Add `DraftSaveDirective` to your component's `imports`, then:

```html
<form [formGroup]="form" draftSave="signup" (ngSubmit)="submit()"></form>
```

The key (`signup`) must be unique for each form.

## Options

| Input                | Default   | What it does                      |
| -------------------- | --------- | --------------------------------- |
| `draftExclude`       | `[]`      | Field names to skip               |
| `draftDebounce`      | `500`     | Delay before saving, in ms        |
| `draftExpiryDays`    | `7`       | Days before a draft expires       |
| `draftStorage`       | `'local'` | `'local'` or `'session'`          |
| `draftClearOnSubmit` | `true`    | Clear the draft on a valid submit |

Use `#draft="draftSave"` to call `draft.clear()` or read `draft.restored()`.

## Good to know

- Fields with names like password, token, OTP or CVV are not saved. Use `draftExclude` for any other sensitive field.
- Drafts are stored unencrypted in the browser.
- If your API call can fail, set `[draftClearOnSubmit]="false"` and call `draft.clear()` on success.
- Added `FormArray` rows are not recreated on restore.
