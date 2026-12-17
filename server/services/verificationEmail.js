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
      template_params: {
        email,
        passcode: code,
        time: '10 minutes',
        to_email: email,
        verification_code: code,
      },
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    const details = (await response.text()).toLowerCase();
    // Keep provider response bodies out of logs because they can contain email addresses.
    const reason = [
      [/non.browser|server.side|client.side|api access|origin/, 'Check EmailJS API access settings.'],
      [/private key|public key|access token/, 'Check the EmailJS account keys.'],
      [/recipient|to email/, 'Check the template recipient field.'],
      [/template|service/, 'Check the configured EmailJS template and service IDs.'],
      [/captcha/, 'Check the template CAPTCHA setting.'],
    ].find(([pattern]) => pattern.test(details))?.[1];
    const error = new Error([`EmailJS returned HTTP ${response.status}.`, reason].filter(Boolean).join(' '));
    error.providerStatus = response.status;
    throw error;
  }
}
