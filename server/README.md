# QuikBite authentication

`index.js` connects to MongoDB and starts the Express app. Auth routes and controllers live in `routes/` and `controllers/`. Mongoose schemas live in `models/`, the database connection lives in `lib/connectDB.js`, and the OTP, EmailJS, and session logic lives in `services/`.

Use Node.js 22 or newer. Copy `.env.example` to `.env` if you do not already have a local configuration. Set `MONGODB_URI` and use `quikbite_os` as the database name, or set `MONGODB_DB` to override it. Generate a local `OTP_SECRET` with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Fill in `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, and `EMAILJS_PRIVATE_KEY`. Connect your email service and enable Server-side or Hybrid API access. Set the template recipient to `{{to_email}}` and include `{{verification_code}}` in the message. The code expires after 10 minutes. [EmailJS server-side configuration](https://www.emailjs.com/docs/examples/nodejs/)

Set `HOST`, `PORT`, and `EMAILJS_API_URL` in `server/.env` using `server/.env.example` as a reference. Set `AUTH_SERVER_URL` in `frontend/.env` to the backend origin, including its port if applicable. Restart both processes after changing these settings.

Run `npm install` and `npm run dev` in `server`. In a second terminal, run `npm run dev` in `frontend`. Open the Next.js URL printed in the frontend terminal. Next.js forwards browser auth requests to `AUTH_SERVER_URL`. For an HTTPS deployment, set `NODE_ENV=production` on the server to enable secure session cookies.
