# Arjun Khan — Hybrid Portfolio

GitHub Pages portfolio with public academic/technology content and a separate password-protected biodata area powered by Google Apps Script.

## Files
- `index.html`, `style.css`, `script.js`: public portfolio.
- `IMG-20251129-WA0014.jpg`: public profile image.
- `apps-script/Code.gs`, `apps-script/Login.html`: copy these into a Google Apps Script project.

## Configure private access
1. Create a project at https://script.google.com/.
2. Copy `apps-script/Code.gs` into the Apps Script file `Code.gs`.
3. Add an HTML file named `Login` and copy `apps-script/Login.html`.
4. In **Project Settings → Script Properties**, add:
   - `ACCESS_PASSWORD`: a long, unique shared password. Never commit it to GitHub.
   - `PRIVATE_BIODATA_JSON`: private data as compact JSON. Example:
```json
{"sections":[{"title":"Personal information","fields":{"Full name":"Enter your value","Place and date of birth":"Enter your value","Email":"Enter your value","Phone":"Enter your value","Address":"Enter your value"}}]}
```
   Replace example values in Script Properties only, not in this repository.
5. Select **Deploy → New deployment → Web app**; execute as **Me**, access **Anyone**.
6. Copy the deployment URL ending in `/exec`.
7. Replace `PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE` in `script.js` with that URL, then commit.
8. Open the GitHub Pages website and test with the password.

## Security notes
- Password and private data are stored in Apps Script Script Properties, not GitHub.
- Private data is returned only after server-side password validation.
- A server-side session token expires after 20 minutes.
- The attempt counter is a basic friction mechanism tied to a browser-generated client ID, not an IP address; it is not a substitute for strong account authentication.
- Anyone who knows the shared password can view the private data. Use a unique password and share it only with intended recipients.
- Do not put highly sensitive identifiers or information that should never be shared online behind a shared password. For stronger privacy, use Google-account-based access controls and restrict the Web App audience.
- The public page intentionally omits home address, personal phone, exact birth date, physical measurements, and private email.


## Important: previous public history
Removing the old CV and private fields from the latest branch does not erase earlier Git commits, cached copies, forks, or downloads. Because the previous public page contained personal contact and address information, treat those details as already exposed. If the repository must no longer contain that historical data, rewrite the repository history (for example with `git filter-repo`) and force-push the cleaned history; this is a separate, destructive operation and should be done carefully.
