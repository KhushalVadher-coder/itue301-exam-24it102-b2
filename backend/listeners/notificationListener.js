
const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", async (data) => {
  try {
    console.log("\n[NOTIFICATION] SMS started:", new Date().toISOString());
    console.log("Tracking ID:", data.trackingId);
    console.log("Destination:", data.destinationCity);
    console.log("Customer Email:", data.email);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log("[NOTIFICATION] SMS completed:", new Date().toISOString());
    console.log("Notification sent successfully.\n");
  } catch (error) {
    console.error("[NOTIFICATION ERROR]", error.message);
  }
});

module.exports = parcelEvents;
