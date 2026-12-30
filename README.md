# Arjun Khan — Hybrid Portfolio

GitHub Pages portfolio with public project documentation and a password-protected private biodata area powered by Google Apps Script and Google Drive.

## Repository files
- `index.html`, `style.css`, `script.js`: public portfolio and public documentation library.
- `biodata.html`, `biodata.js`: authenticated private biodata, CV, and private documentation.
- `apps-script/Code.gs`, `apps-script/Login.html`: Google Apps Script backend and login interface.

## Apps Script setup

1. Open the existing Google Apps Script project.
2. Replace the contents of `Code.gs` with `apps-script/Code.gs`.
3. Replace the contents of the HTML file named `Login` with `apps-script/Login.html`.
4. In **Project Settings → Script Properties**, configure these properties:

| Property | Value |
|---|---|
| `ACCESS_PASSWORD` | A long, unique password that is not committed to GitHub. |
| `PUBLIC_PROJECTS_FOLDER_ID` | `1GmsbL_Nd4ImO1Kia9Q-P5bXbPxHdgYmc` |
| `PUBLIC_DOCUMENTATION_FOLDER_ID` | `1s_wz1P84q7wPuq-tvvyZqkFMczhe5PDX` |
| `PUBLIC_ACHIEVEMENTS_FOLDER_ID` | `1ZVwnGpVur4Y4bKxPiykekDQ9Y6qPhZqn` |
| `PRIVATE_DOCUMENTATION_FOLDER_ID` | Private Drive folder ID; configure in Script Properties only. |
| `PRIVATE_PROFILE_FILE_ID` | Private `biodata.json` file ID; configure in Script Properties only. |
| `PRIVATE_CV_FILE_ID` | Private CV PDF file ID; configure in Script Properties only. |

Keep any existing `ACCESS_PASSWORD` value if it is already configured. The old `DOCUMENTATION_FOLDER_ID` property is accepted as a fallback for the public documentation folder, but the three new public folder properties are recommended.

5. Confirm that files in the three public folders are shared as **Anyone with the link — Viewer**. The backend intentionally omits files that are not link-accessible.
6. After changing `Code.gs` or `Login.html`, open **Deploy → Manage deployments**, edit the existing Web App deployment, choose **New version**, then deploy. Saving Script Properties alone does not require a new deployment, but code changes do.
7. Keep the deployment set to **Execute as Me**, access **Anyone**. Copy the `/exec` URL from that exact deployment.
8. Confirm that the `/exec` URL is identical in `PRIVATE_ACCESS_CONFIG.appsScriptUrl` in both `script.js` and `biodata.js`. If it differs, update both files on this branch. Do not use a URL from another Apps Script project or an older deployment.
9. Test public categories, login, academic profile, CV preview/download, and private document preview/download. If a property exists in the Apps Script editor but the website reports it missing, first verify that the website URL points to the same Apps Script project, then verify the deployed version.

## Security and limits

- Passwords and private profile content must remain in Apps Script / Google Drive, never in public JavaScript.
- The server validates a session token for every private request. Sessions expire after 20 minutes.
- Failed password attempts are limited to five per generated browser client ID, followed by a 10-minute lockout.
- Private document previews accept image and PDF files up to 8 MB each.
- Public files must be link-accessible; private files do not need public sharing.
- Anyone who knows the shared password can access the private section. Do not store highly sensitive identifiers or information that should never be published online.
- Removing sensitive information from the current branch does not erase earlier Git commits, cached copies, forks, or downloads.
