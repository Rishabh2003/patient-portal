# Patient Portal Demo

## Run locally

Use Node.js 22.13 or newer.

1. Start the NestJS REST API in one terminal:
   ```sh
   npm run server
   ```
2. Start the Vite app in another terminal:
   ```sh
   npm run dev
   ```

The app sends REST requests through Vite's `/api` proxy to the local NestJS server.

## Frontend structure

- `src/routes/AppRoutes.jsx` defines URLs and role-based access guards.
- `src/layouts/` contains the shared portal shell and role-specific navigation.
- `src/pages/` contains page-level data loading and actions.
- `src/components/patients/` and `src/components/doctors/` contain reusable profile and directory UI.
- `src/components/DirectorySearch.jsx` and `src/lib/directorySearch.js` provide shared directory search.
- `src/lib/` contains authentication, REST request, and directory-search helpers.
- `server/src/main.ts` starts the NestJS application and enables request validation.
- `server/src/app.module.ts` connects feature modules and application-level guards.
- `server/src/common/` contains the role/session guards and shared custom decorators and types.
- `server/src/auth/` handles registration, login, and session management.
- `server/src/patients/` handles patient records, assignments, and doctor notes.
- `server/src/doctors/` handles the doctor directory and professional profiles.
- `server/src/profile/` handles the signed-in user's profile and shared notes.
- `server/src/database/database.ts` creates or migrates the SQLite database used by the API.

The REST API routes are grouped under `/api`: `/auth` for login and registration, `/patients` for patient records, `/doctors` for the doctor directory, and `/profile` for the current user's information.

## Demo account storage

The NestJS API stores accounts in `server/data/patient-portal.db` using SQLite. Passwords are hashed with Node.js `scrypt`; the original passwords are not stored. The database file is local and ignored by Git. Existing demo accounts share the password `CarePointDemo123!`.

Choose Patient or Doctor on the sign-in page. Register from that same choice to create the corresponding account; doctor sign-in only accepts doctor accounts. Patient registration collects a full name, email, password, and phone number; doctor registration collects a full name, email, password, specialization, and license number. Patients can complete and edit their profile with required date of birth, gender, and phone number plus optional address and medical details, including a free-text problem category (for example, malaria or asthma). Doctors can review and edit their own name, email, specialization, and license from the Doctor Profile page. The doctor dashboard shows each patient's email, problem category, and medical conditions. The Patients and Assigned Patients pages include search by name, email, phone, problem category, or medical conditions. Doctors can assign an unassigned patient to themself, and use the separate Assigned Patients page for patients taken on by that doctor. A patient can have one assigned doctor at a time; doctors can unassign their own patients, while patients assigned to another doctor remain visible but cannot be claimed. Assignments are stored in SQLite. Doctors can edit patient profile details and keep diagnosis/update notes. Notes are private to the doctor by default; a doctor can explicitly share or unshare each note, and patients see only shared notes in their profile. Patients can browse registered doctors and their specialization and license details.

Portal data requests require a signed-in account and are role-checked by the API. Sessions expire after eight hours; use **Log out** to end a session.

This is a local demo setup, not a production or HIPAA-compliant patient data system. Doctor registration is not restricted in this demo, and the local SQLite database does not encrypt profile data at rest.
