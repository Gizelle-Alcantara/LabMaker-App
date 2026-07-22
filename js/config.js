// ---------------------------------------------------------------------------
// ⚠️ DEMO ONLY — this is NOT real authentication.
//
// This password is compared directly in client-side JavaScript, which means
// anyone can read it in the browser's dev tools, view-source, or this very
// file. It exists only so the prototype can demonstrate a "gated" admin
// entry point.
//
// In a real implementation, replace ADMIN_PASSWORD and the check in
// js/handlers.js (action 'submit-admin-gate') with a call to a backend, e.g.:
//   POST /api/login  { senha }  →  { token }  (validated server-side,
//   never compare passwords in the browser).
// ---------------------------------------------------------------------------
export const ADMIN_PASSWORD = 'senai123';
