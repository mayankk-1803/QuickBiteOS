# QuikBite authentication

`index.js` connects to MongoDB and starts the Express app. Auth routes and controllers live in `routes/` and `controllers/`. Mongoose schemas live in `models/`, the database connection lives in `lib/connectDB.js`, and the OTP, EmailJS, and session logic lives in `services/`.

Use Node.js 22 or newer. Copy `.env.example` to `.env` if you do not already have a local configuration. Set `MONGODB_URI` and use `quikbite_os` as the database name, or set `MONGODB_DB` to override it. Generate a local `OTP_SECRET` with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Fill in `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, and `EMAILJS_PRIVATE_KEY`. Connect your email service and enable Server-side or Hybrid API access. The built-in EmailJS OTP template uses `{{email}}` for the recipient and `{{passcode}}` and `{{time}}` in the message. Custom templates can also use `{{to_email}}` and `{{verification_code}}`. The code expires after 10 minutes. If delivery fails, the server terminal reports the provider status and any recognized configuration issue. [EmailJS server-side configuration](https://www.emailjs.com/docs/examples/nodejs/) · [OTP template fields](https://www.emailjs.com/docs/user-guide/pre-built-email-templates/)

Set `PORT`, `FRONTEND_ORIGIN`, and `EMAILJS_API_URL` in `server/.env` using `server/.env.example` as a reference. The server loads that file at startup, including when Nodemon runs `node index.js`. Set `BACKEND_URL` and `NEXT_PUBLIC_API_URL` in `frontend/.env.local` to the backend origin. Browser auth calls use relative URLs and go through the Next.js proxy. Restart both processes after changing these settings.

Run `npm install` and `npm run dev` in `server`. In a second terminal, run `npm run dev` in `frontend`. Open the frontend URL configured in `FRONTEND_ORIGIN`. Next.js forwards browser auth requests to `BACKEND_URL`. For an HTTPS deployment, set `NODE_ENV=production` on the server to enable secure session cookies.
