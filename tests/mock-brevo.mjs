const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith('https://api.brevo.com/v3/smtp/email')) {
    const payload = JSON.parse(init.body);
    const otp = payload.htmlContent.match(/>(\d{6})<\/span>/)?.[1];
    if (otp) {
      process.send?.({type: 'test-otp-issued', email: payload.to[0].email, otp});
    } else if (/Thank You for Visiting Indore Colleges/i.test(payload.subject || '')) {
      process.send?.({type: 'test-thank-you-email', email: payload.to[0].email, subject: payload.subject});
    } else {
      throw new Error('Test mail payload did not contain a recognized email template.');
    }
    return new Response(null, {status: 201});
  }
  return originalFetch(input, init);
};
