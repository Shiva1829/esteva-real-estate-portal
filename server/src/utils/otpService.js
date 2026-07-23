/**
 * Sends an OTP via SMS/WhatsApp. If no provider credentials are configured
 * (local/dev), the OTP is logged to the console so the login flow can be
 * fully tested without a paid SMS gateway. To go live, integrate a real
 * provider here (Twilio, MSG91, Gupshup, etc.) using SMS_API_KEY / WHATSAPP_API_KEY.
 */
const sendOTP = async (mobile, otp, channel = 'sms') => {
  if (!process.env.SMS_API_KEY) {
    console.log('--------------------------------------------------');
    console.log(`[DEV MODE] OTP not sent via ${channel} (no provider configured).`);
    console.log('Mobile:', mobile);
    console.log('OTP:', otp);
    console.log('--------------------------------------------------');
    return { simulated: true };
  }

  // Example integration point for a real provider:
  // await axios.post('https://api.smsprovider.com/send', { to: mobile, message: `Your OTP is ${otp}` });
  return { simulated: false };
};

module.exports = sendOTP;
