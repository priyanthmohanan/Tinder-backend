const cron = require("node-cron");
const { subDays, startOfDay, endOfDay } = require("date-fns");
const ConnectionRequest = require("../models/connectionRequest");
const sendEmail = require("./sendMail");

cron.schedule(
  "* 8 8-14 * *",
  async () => {
    try {
      const today = new Date();
      if (today.getDay() !== 6) return;

      const yesterday = subDays(new Date(), 1);
      const yesterdayStart = startOfDay(yesterday);
      const yesterdayEnd = endOfDay(yesterday);

      const pendingRequest = await ConnectionRequest.find({
        status: "interested",
        createdAt: {
          $gte: yesterdayStart,
          $lte: yesterdayEnd,
        },
      }).populate("fromUserId toUserId");  

      const listOfEmails = [
        ...new Set(
          pendingRequest
            .map((request) => request.toUserId ?.emailID)
        ),
      ];

      for (const email of listOfEmails) {
        await sendEmail({
          to: email,
          subject: "New friend requests pending on DevTinder",
          heading: "Pending Connection Requests",
          bodyText:
            "You have pending connection requests from yesterday on DevTinder. Log in to accept or reject them.",
        });
      }
    } catch (err) {
    }
  },
  { timezone: "Asia/Kolkata" }
);
