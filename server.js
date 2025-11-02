import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors({origin: "http://localhost:3000",}));
app.use(express.json());

const APP_EMAIL = process.env.APP_EMAIL || "walpoletodd@gmail.com";
const PROVIDER_EMAIL = process.env.PROVIDER_EMAIL || "twalpole88@yahoo.com";

app.post("/send-email", async (req, res) => {
  const { name, email, amount } = req.body || {};
  if (!name || !email || !amount) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  try {
    // Use Gmail with App Password
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: APP_EMAIL,
        pass: process.env.APP_PASSWORD,
      },
    });

    const html = `
      <p>Hi ${name},</p>
      <p>Thank you for your payment of <strong>$${amount}</strong> to <em>Split-O-Pot-omus</em>.</p>
      <p>If you have questions, reply to this email.</p>
      <p>— Split-O-Pot-omus</p>
    `;

    const mailOptions = {
      from: APP_EMAIL,
      to: email,
      bcc: PROVIDER_EMAIL,
      subject: "Split-O-Pot-omus — Payment Confirmation",
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId);
    res.json({ success: true, messageId: info.messageId });
  } catch (err) {
    console.error("Send email error:", err);
    res.status(500).json({ success: false, error: err.toString() });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend listening on port ${PORT}`));


app.get('/test-email', async (req, res) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.APP_EMAIL,
        pass: process.env.APP_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"Split-O-Pot-omus" <${process.env.APP_EMAIL}>`,
      to: process.env.APP_EMAIL,
      bcc: process.env.PROVIDER_EMAIL,
      subject: '✅ Split-O-Pot-omus Email Test',
      text: 'Your test email from Split-O-Pot-omus was sent successfully!',
    });

    console.log('Test email sent:', info.response);
    res.send('✅ Test email sent successfully!');
  } catch (err) {
    console.error('Error sending test email:', err);
    res.status(500).send('❌ Error sending test email.');
  }
});

app.post("/send-confirmation", async (req, res) => {
  const { name, email, amount } = req.body;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.APP_EMAIL,
      pass: process.env.APP_PASSWORD,
    },
  });

  const mailOptions = {
    from: `"Split-O-Pot-omus" <${process.env.APP_EMAIL}>`,
    to: email,
    bcc: "walpoletodd@gmail.com",
    subject: `Split-O-Pot-omus Payment Confirmation`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #222;">
        <h2 style="color: #0066cc;">Thank you, ${name || "friend"}!</h2>
        <p>We’ve received your Split-O-Pot-omus form submission.</p>
        <p><strong>Amount Paid:</strong> $${amount}</p>
        <p>Your payment via Venmo has been received or is being processed.</p>
        <p>We appreciate your participation!</p>
        <br/>
        <p style="font-size: 0.9em; color: #666;">– The Split-O-Pot-omus Team</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Email sent successfully" });
  } catch (error) {
  console.error("Error sending email:", error.message);
  console.error(error);
  res.status(500).json({ error: error.message });
}

});


