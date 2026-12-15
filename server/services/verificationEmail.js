const {
  EMAILJS_API_URL, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY,
} = process.env;

export function isEmailConfigured() {
  return Boolean(EMAILJS_API_URL && EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID &&
    EMAILJS_PUBLIC_KEY && EMAILJS_PRIVATE_KEY);
}

export async function sendVerificationEmail(email, code) {
  const response = await fetch(EMAILJS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      accessToken: EMAILJS_PRIVATE_KEY,
      template_params: { to_email: email, verification_code: code },
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`EmailJS returned HTTP ${response.status}`);
}
