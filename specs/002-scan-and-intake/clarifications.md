# Clarifications: Scan and Intake

- PDF uploads use text extraction first; scanned PDFs with no embedded text fall back safely to a demo extraction draft.
- Uploaded files are not durably stored before confirmation in this MVP.
- Camera capture is implemented via file input capture attributes to keep the stack simple and Vercel-friendly.
- The app can run without Groq keys; in that mode the scan step still produces a realistic reviewable draft.
