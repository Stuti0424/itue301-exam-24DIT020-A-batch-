
const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", async (data) => {
  const time = () => new Date().toLocaleTimeString();

  try {
    console.log("[NOTIFY] start", time());

    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log(
      "[NOTIFY] done",
      data.trackingId,
      data.customerEmail,
      time()
    );
  } catch (error) {
    console.error("[NOTIFY] error:", error.message);
  }
});
