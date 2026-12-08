
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (
    typeof destinationCity !== "string" ||
    !destinationCity.trim() ||
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    !["standard", "express"].includes(serviceType)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid parcel details"
    });
  }

  next();
}

module.exports = validateParcel;
