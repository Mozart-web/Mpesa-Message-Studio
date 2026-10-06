# Editable message workspace

Recreate the uploaded M-PESA message screen as a live, editable development preview.

- Add an editing panel for sender, recipient, transaction reference, amount, balance, fees, date, time, daily limit, and link-card text.
- Keep the dark message-screen appearance from the reference, including its branded image.
- Update the preview immediately as fields change; offer reset and JSON export for app development.
- Keep a visible “DEMO · NOT A REAL TRANSACTION” label in the preview and exports.
- Build only the editing interface; no real payments, message sending, or saved accounts.

## Technical details
Use React state for draft edits, existing form controls, and semantic style tokens. Extract the reference’s link-card artwork as a media asset, not the whole screenshot. Add page-specific metadata and record the frontend-only architecture.
