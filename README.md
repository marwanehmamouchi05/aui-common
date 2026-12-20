# AUI Common
A student portal for Al Akhawayn University (AUI). It brings academic planning, course and professor information, student conversations, roommate discovery and Atlas into one place. It complements MyAUI; it is not an official university system.

**Live deployment:** https://zgaav2gvyl.execute-api.us-east-1.amazonaws.com/

## Run the application
Requires Node.js 22 or later. No npm dependencies or AI key are needed.
```bash
git clone https://github.com/marwanehmamouchi05/aui-common.git
cd aui-common
npm test
npm start
```
Open http://localhost:8765. You can also run `npm run build` to create the deployable Worker in `dist/server/`.

## Evaluation walkthrough
1. Open **My space** to view the fictional Youssef profile (Computer Science, intended Business Administration minor).
2. Open **Degree planner**: select Year 1–4, mark a course completed, change semester/status, and reload to verify browser persistence.
3. Open **Courses** or **Professors** and filter SSE/SBA/SHSS; open a detail page. Review sample syllabi, files and ratings. Add your own demo contribution or rating; they stay in this browser.
4. Open **Roommates**, click Private message and send a test message; the inbox demonstrates one-to-one conversations, but the other person is fictional and its response is simulated.
5. Open Atlas, ask "who i am", "what is my major", "how many absences can I have in Calculus I", then "twice a week". Ask "how many courses do I still need to graduate?" and an unrelated question such as "give me a pizza recipe". Check the answer and official references. The Atlas status identifies server connection or offline fallback.

## Architecture
A layered modular monolith, deployed as one AWS Lambda function behind an API Gateway HTTP API. The browser presents HTML/CSS/JavaScript and keeps the demo portal state in localStorage. Lambda serves the frontend and accepts JSON at /api/atlas. The Atlas module normalizes misspellings, ranks examples with BM25-style retrieval, recognizes entities, maintains bounded follow-up context, and uses deterministic skills and the bundled catalogue to answer. Browser fallback keeps basic Atlas available if the endpoint fails. No direct connection to MyAUI or live student database.
  
```mermaid
flowchart TD
  U[Student browser] --> F[HTML CSS JS portal]
  F <--> L[(Browser localStorage)]
  F -->|POST /api/atlas: question, demo profile, plan, frequency, context| G[API Gateway HTTP API] --> W[Lambda HTTP handler]
  W --> A[Atlas native engine: normalization, retrieval, rules]
  A --> K[Bundled catalogue and skill references]
  W -->|Unclear question| Q[(DynamoDB atomic quota)]
  Q -->|Reservation accepted| O[Amazon Bedrock Nova Micro]
  O -->|Validated skill ID only| A
  W -->|JSON answer, source, context| F
  F -. API unavailable .-> B[Browser Atlas fallback]
```
Layered architecture avoids unnecessary microservices and keeps the interface, request handling and academic reasoning separate. The server is stateless: each request carries bounded conversation context. LocalStorage is not a shared or production database.

## Atlas API
Native Atlas works immediately; no credentials. Example:
```bash
curl -X POST http://localhost:8765/api/atlas -H "Content-Type: application/json" -d '{"question":"what is my major"}'
```
Response fields: `answer`, `source`, `memory`, `engine`. Send returned memory with a follow-up. Optional `profile`, `plan`, and `frequency` are validated. Do not send student ID numbers, passwords, grades or private messages.

### Connect a local Gemma model (optional)
1. Install Ollama from https://ollama.com and start it on your computer.
2. Run `ollama list` to see exact installed model names. If you have none, choose an appropriate Gemma model from https://ollama.com/library/gemma3 and pull its exact tag.
3. Set the following in PowerShell:
   ```powershell
   $env:ATLAS_OLLAMA_URL = "http://127.0.0.1:11434"
   $env:ATLAS_OLLAMA_MODEL = "gemma3:4b" # replace with your installed tag
   npm start
   ```
   On macOS/Linux: `ATLAS_OLLAMA_URL=http://127.0.0.1:11434 ATLAS_OLLAMA_MODEL=gemma3:4b npm start`.
4. The app sends questions to its own backend. Only when Native cannot confidently connect a question to an AUI topic, the backend may ask Ollama to select an allowed skill. The model does not invent facts or calculate attendance. If Ollama is unavailable, the native clarification remains.
5. Test /api/health and ask Atlas. Native answers return engine=native; accepted model routing returns engine=ollama-routed. No model weights or API credentials are included. AWS uses an IAM role for Bedrock. Native and Amazon Bedrock are tested deployment modes. Optional Gemma inference has not been tested here; it needs an installed model. No autonomous learning or model fine-tuning is implemented.

## Data and limits
The packaged subset contains 91 course/roadmap entries and 38 faculty directory records. Check official catalogue and current course offerings; class schedules, full directory coverage and a real degree audit are not verified. Student identity, demo reviews, syllabus examples and roommate listings are illustrative and explicitly labeled. Private messages, forum posts, files and ratings demonstrate local interactions; no actual student receives them. Do not enter sensitive data. Real cross-user accounts, moderation and storage require future work.

## Testing
`npm test` runs 19 functional and quota regression tests. Test scenarios: identity, major, current courses, attendance follow-up, graduation intent shift, scope, progress, housing, registration, invalid requests and context. Earlier user feedback: one student requested a private roommate conversation rather than public replies, leading to the separate inbox. No larger usability study has been completed. See docs/testing.md for actual evaluation evidence and suggested user tasks.

## Team
- Marwane Hmamouchi — prototype implementation, Atlas logic and integration, live demonstration.
- Adib Salhi — problem framing, target users, and presenting student feedback.
- Ziad Mardi — design decisions, user flows and degree-plan / private-message requirements.
- Zulaikha Humayun — Atlas explanation, testing and future pilot plan.
The allocations for Adib, Ziad and Zulaikha reflect presentation responsibilities and should be confirmed by the team before submission; no invented code authorship is claimed.

## AWS evaluation deployment
The existing native portal runs on **AWS Lambda** (Node.js 22), with the same frontend and backend served through a public API Gateway HTTP API (1 request/second, burst 5). Bedrock Nova Micro classifies unclear student-life questions, but Atlas answers with the existing university rules and records. There are no public API keys or downloads. Model errors, refusal, or quota exhaustion use the native fallback.
- Build: `bash aws/build.sh`.
- Copy `dist/aui-common-lambda.zip` into `aws/`, then run `bash aws/deploy.sh` in AWS CloudShell using an authorized deployment identity. The script creates isolated AUI Common resources in us-east-1 and prints the actual URL and live test responses. It does not change any other project.
- The Lambda execution role permits only the single quota table, the selected Nova model, and its own logs. DynamoDB conditionally reserves each inference attempt before calling Bedrock, capped at 500 total attempts, with no retries, refunds, or counter reset. The maximum output is 64 tokens. The $10 evaluation allowance is a target: a conservative $0.01-per-attempt reserve budgets $5 for inference and leaves headroom for hosting, logs and requests. This is a strict **inference call limit**, not an AWS billing guarantee; anonymous traffic can incur additional infrastructure costs.
- Verify `/api/health`, ordinary native queries and `"At AUI how can I obtain a written record proving my enrollment"`. `engine: bedrock-routed` demonstrates accepted model routing. The browser and API returned the expected Registrar answer with Bedrock routing on December 20, 2026. One earlier request fell back to native; the repeat worked.
- A $10 monthly AWS budget monitor was created for the Project=AUICommon cost-allocation tag with 50%, 80% and 100% alerts to the existing billing contact. Cost reporting can lag and raw Bedrock foundation-model invocations may not carry this tag; the atomic lifetime inference cap protects those calls separately. After evaluation, disable the dedicated API route/stack; retain the quota/data. Do not reset the counter.
- The AWS architecture: browser → API Gateway HTTP API → Lambda → native Atlas and bundled catalogue; uncertain questions → DynamoDB reservation → Bedrock classifier → native skill; browser localStorage remains local. The public endpoint does not receive real MyAUI credentials.
