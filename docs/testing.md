# Usability and functional testing

One formative feedback item was reported by the project team: a student did not want a public roommate negotiation thread. The design changed to a separate conversation inbox. The sample account uses a synthetic persona and demo data, rather than collecting actual student records.

Functional API tests: run `npm test`. Twelve automated assertions passed on the application source, including follow-up questions, identity, graduation, refusal, and invalid requests. These are developer checks, not a usability study or a claim of general AI accuracy.

Proposed usability pilot (not yet conducted): ask five newcomers to find their current classes, mark one complete, find a course resource, open a roommate conversation, and ask Atlas about attendance. Record completion, time, errors and comments. Ask participants for feedback on clarity and privacy. Only report outcomes after actual testing.

## Published deployment walkthrough (20 December 2026)
Developer checked the public site in Chrome:
- Home rendered with six first-semester courses.
- Year 1 and Year 4 displayed courses; completing Calculus I changed 0/42 to 1/42. Toggling it again returned 0/42.
- Professor directory opened, followed by a professor profile and Reviews tab with a labeled sample and review form.
- Course detail and Syllabus tab displayed the illustrative syllabus and upload controls.
- Roommate listing opened a separate inbox; sending a test message produced a labeled simulated reply.
- Atlas handled the Calculus I attendance question and the "twice a week" follow-up, returning a ceiling of four absences and showing "server connected" and the handbook link.
These are developer walkthrough checks, not participant usability measurements.
