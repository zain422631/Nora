# NORA V2 — Complete code bundle

## Files
- `index.html`: website frontend; upload to the root of GitHub Pages.
- `supabase/functions/chat/index.ts`: backend AI proxy; deploy as Supabase Edge Function.
- `README.md`: setup notes.

## Setup
1. Create a Supabase project.
2. Obtain a Groq API key from Groq's developer console.
3. Store it as a Supabase secret named `GROQ_API_KEY` (never put it in HTML/GitHub).
4. Deploy the Edge Function named `chat` from `supabase/functions/chat`.
5. Copy the function URL: `https://YOUR_PROJECT.supabase.co/functions/v1/chat`.
6. Publish `index.html` using GitHub Pages.
7. Open the site and paste the function URL into the URL field.

## Notes
- Groq model access and free-tier limits can change; check current provider availability.
- Conversation context is kept in browser memory only for the current page session; it is not permanent memory.
- Proactive notifications/background voice are not included yet.
- Browser speech recognition and Urdu voice availability vary by Android/browser/device.
- SOS and emergency features are intentionally excluded for the final stage.
