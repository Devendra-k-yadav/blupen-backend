const admin = require("firebase-admin");
const serviceaccount = require("../../firbasetoken1.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceaccount),
});

const sendNotification = (token, title, body) => {
  const payload = {
    notification: {
      title,
      body,
    },
    token,
  };

  return admin.messaging().send(payload);
};

module.exports = { sendNotification };
