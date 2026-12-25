require("dotenv").config();
const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");

const ses = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const escapeHtml = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]))

const sendEmail = async ({ to, subject, heading, bodyText }) => {
  try {
    const command = new SendEmailCommand({
      Source: process.env.SES_FROM_EMAIL,
      Destination: { ToAddresses: [to] },
      Message: {
        Subject: { Data: subject, Charset: "UTF-8" },
        Body: {
          Text: { Data: bodyText, Charset: "UTF-8" },
          Html: {
            Data: `<div style="font-family: Arial, sans-serif;">
                       <h2>${escapeHtml(heading)}</h2>
                       <p>${escapeHtml(bodyText)}</p>
                     </div>`,
            Charset: "UTF-8",
          },
        },
      },
    });

    const res = await ses.send(command);
    return res;
  } catch (err) {
    return null;
  }
};

module.exports = sendEmail;