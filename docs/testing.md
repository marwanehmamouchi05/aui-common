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

### AWS evaluation deployment — 20 December 2026
- CloudFormation stack deployed after switching from reserved Lambda concurrency (account quota rejected it) to an API Gateway HTTP API with rate 1 request/sec and burst 5.
- Public health endpoint returned HTTP 200, 91 course/roadmap entries and 38 faculty records.
- Native profile query returned Youssef as expected. Bedrock routed the question “At AUI how can I obtain a written record proving my enrollment” to the documents skill, returning the Registrar guidance and MyAUI link in both the API and browser. An earlier browser request used offline fallback before a subsequent successful retry.
- 19 local automated tests passed, including the 500-attempt simulated concurrent quota test. DynamoDB contained a reservation after actual AWS model attempts. This is not a production-scale load or usability test.
- AWS budget monitor created at $10/month for project-tagged costs, with 50/80/100% actual alerts. Cost notification delays and untagged Bedrock usage are possible; Bedrock additionally has the 500-attempt lifetime cap. Public traffic cannot be given an absolute AWS invoice ceiling.
