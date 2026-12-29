Version 1.00: Initial release of Salus. Added Sign In, Forgot Password (email code panel), Sign Up (Patient and Doctor, birthdate auto-age), doctor list with price range filter and sort, appointment booking, doctor schedules, appointment management and medical records.

Notes:
- Data is stored in the browser (localStorage). No server; the reset code is shown on screen because no mail server is connected.
- Demo doctors: dr.reyes@salus.test, dr.tan@salus.test, dr.cruz@salus.test (password: doctor123)
- Open index.html in a browser to run.

Version 1.01: Redesigned Sign In, Sign Up and Forgot Password (show/hide password, confirm password, strength meter, inline errors, two-step reset). Responsive layout for mobile, tablet, laptop and desktop.

Version 1.02: Added Salus logos (square: app icon, splash and loading screen; horizontal: header and auth pages), web app manifest, blue theme from the logo, and a modernized Sign In, Sign Up and Forgot Password.


Version 1.03: Added a full-screen Settings panel (profile details, System/Light/Dark display, Terms of Service, Privacy Policy, About, Log out). Removed the name and Sign out from the header. Moved the doctor Profile tab into Settings.


Version 1.04: Salus is now for online medical sessions only (video or audio), with no face-to-face booking. Added a session type choice and a Join session button on confirmed sessions (opens Jitsi Meet; internet needed, and the first person to join may be asked to sign in). Replaced the Settings text button with an icon.

## v1.05
- Archive and Delete icons on completed and cancelled sessions (per account).
- Archive list in Settings with Restore and Delete.
- Fixed the Display border; grouped Terms, Privacy and About.

## v1.06
- Replaced the default HTML dropdowns and date inputs with centered grid pickers: Birthdate (Month, Day, Year), Gender, Specialty, Sort by, Schedule (date grid, then time grid) and Session type (Video / Audio).
- Birthdate picker moves from Month to Day to Year automatically, adjusts days to the month and blocks future dates.
- Redesigned Find doctors: centered heading, filter card with Reset, doctor cards with avatar, specialty, fee, next available time and a booking form.
- Filters update the list without jumping back to the top. Past time slots (earlier today) are no longer offered.
- Dates now read like "December 22, 2026, 9:00 AM" everywhere.


## v1.07
- 12 new specialties and 15 new demo doctors (password: doctor123). Added to existing saved data too.
- Icons for System, Light and Dark in Settings > Display.
- Fire icon beside General Medicine.


## v1.08
- Concern search above Specialty in Filter doctors. Typing a concern (e.g. Kidney) selects the matching specialty (Nephrology).
- 12 more specialties, each with a demo doctor (password: doctor123).
- Emergency warning for urgent symptoms typed in the search.


## v1.09
- Affordable doctors in every specialty at ₱199, ₱200, ₱250, ₱299, ₱300, ₱399, ₱450 and ₱499 per session (password: doctor123).


## v1.10
- You stay signed in after closing and reopening Salus, until you click Log out.

## v1.12
- Notification Center (bell beside Settings): confirmations, cancellations, reminders (24 h), prescription updates, new records, doctor messages.

## v1.13
- Follow-up Scheduling from Confirmed or Completed sessions; the other person accepts or cancels.


## v1.14
- Appointment Rescheduling: Reschedule button on Pending and Confirmed sessions. Patients pick another open schedule; doctors enter a new date and time. The session returns to Pending and the other person accepts or cancels. Optional reason; both sides are notified.
- Doctor Reviews: after a doctor marks a session Completed, the patient can rate 1 to 5 stars with optional feedback (edit or delete later). Average rating and reviews show on each doctor card; doctors see their ratings under Sessions and get a notification.
- Favorite Doctors: star icon on each doctor card, plus a Favorites filter in Filter doctors. Favorites stay listed even with no open schedule.


## v1.15
- Consultation Summary: every completed session has a Summary button with the patient, doctor, date and time, session type, reason and booked follow-up. The doctor adds findings, advice, prescription and follow-up recommendation; the patient reads them and is notified.
- Digital Medical Certificate: issued automatically when the doctor completes a session, with the Salus logo, doctor and patient names, date, time, certificate number and reference code. Download as an A4 PDF or Print. Sessions completed before this version get one when first opened.
- A session can be marked Completed only once its scheduled time has started.
- Limits: the certificate confirms the consultation only (no diagnosis or rest days), has no handwritten signature or license number, and its reference code cannot be verified by third parties without a server. Letters outside the Latin alphabet may print as "?".

- Certificate design refresh: two-colour (deep blue and cyan) curved borders at the top and bottom, centered Salus logo, no table or extra rules, and detailed paragraph wording with the doctor, specialty, date, time, session type, certificate number and reference code. The single signature line remains.


Version 1.17: On laptop and desktop (1024px and wider), the section tabs (Find doctors, My sessions, Medical records, and the doctor equivalents) moved to the top bar beside the notification and settings icons, with space between. Available doctors now shows 3 cards per row, or 4 from 1360px wide. Phone and tablet layouts are unchanged.

Version 1.18: Doctor cards in Available doctors stay the same size with long names. The name uses the full card width, is limited to 2 lines with smaller text for long names (hover to see the full name), the specialty has its own row, and the fee sits beside the rating.

Version 1.19: The top navigation stays fixed while scrolling (on phones and tablets the section tabs stick just below the header). A scroll-to-top button appears at the bottom right after scrolling down.

Version 1.20: The Filter doctors panel is now the same width as the Available doctors cards. On laptop and desktop (1024px and wider), all five filters sit in one row.
