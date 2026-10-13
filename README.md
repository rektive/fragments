### Fragments

## Prerequisites

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Git](https://git-scm.com/)
- `curl` (or `curl.exe` on Windows)
- An AWS Cognito User Pool with configured Hosted UI and App Client

---

## Environment Configuration

Create a `.env` file in the root directory of the project:

```env
PORT=8080
NODE_ENV=development
LOG_LEVEL=debug

# AWS Cognito Configuration
AWS_COGNITO_POOL_ID=us-east-2_f9rs6tcEM
AWS_COGNITO_CLIENT_ID=your_cognito_client_id_here
```
## Start 
- git clone [https://github.com/rektive/fragments.git](https://github.com/rektive/fragments.git)
- cd fragments
- npm i
- npm run dev
- npm start

## Server runs on http://localhost:8080
