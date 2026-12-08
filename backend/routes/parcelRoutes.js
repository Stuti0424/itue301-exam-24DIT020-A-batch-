
const express = require("express");
const mongoose = require("mongoose");

const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const parcelEvents = require("../events/parcelEvents");

const router = express.Router();

// Book a new parcel
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const {
        originHubId,
        destinationCity,
        weightKg,
        serviceType
      } = req.body;

      if (!mongoose.isValidObjectId(originHubId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid hub ID"
        });
      }

      const hub = await Hub.findById(originHubId);

      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Origin hub does not exist or is not operational"
        });
      }

      if (weightKg < 0.1 || weightKg > 30) {
        return res.status(400).json({
          success: false,
          message: "Weight must be between 0.1 and 30 kg"
        });
      }

      const customer = await Customer.findById(req.user.id);

      if (!customer) {
        return res.status(401).json({
          success: false,
          message: "Customer account not found"
        });
      }

      const base = 50 + 20 * weightKg;

      const charge = Math.round(
        serviceType === "express" ? base * 1.5 : base
      );

      const trackingId =
        "SP" + Date.now() + Math.floor(Math.random() * 10000);

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg,
        serviceType,
        charge
      });

      // Emit notification without waiting for completion
      setImmediate(() => {
        parcelEvents.emit("parcel-booked", {
          trackingId: parcel.trackingId,
          destinationCity: parcel.destinationCity,
          customerEmail: customer.email
        });
      });

      res.status(201).json({
        success: true,
        message: "Parcel booked successfully",
        parcel
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get parcels belonging to logged-in customer
router.get(
  "/my",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      const parcels = await Parcel.find({
        customerId: req.user.id
      })
        .sort({ createdAt: -1 })
        .populate("originHubId", "name city");

      res.json({
        success: true,
        parcels
      });
    } catch (error) {
      next(error);
    }
  }
);

// Cancel parcel (owner only)
router.patch("/:id/cancel", authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel another customer's parcel"
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked parcels can be cancelled"
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    res.json({
      success: true,
      message: "Parcel cancelled",
      parcel
    });
  } catch (error) {
    next(error);
  }
});

// Update parcel status
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findById(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found"
        });
      }

      const FLOW = [
        "booked",
        "in-transit",
        "out-for-delivery",
        "delivered"
      ];

      const currentIndex = FLOW.indexOf(parcel.status);
      const nextIndex = FLOW.indexOf(req.body.status);

      if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid status transition"
        });
      }

      parcel.status = req.body.status;
      await parcel.save();

      res.json({
        success: true,
        message: "Parcel status updated",
        parcel
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
