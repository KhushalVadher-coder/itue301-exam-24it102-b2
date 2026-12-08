
const express = require("express");
const crypto = require("crypto");

const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const parcelEvents = require("../events/parcelEvents");

const router = express.Router();

// BOOK PARCEL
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
        serviceType,
      } = req.body;

      const hub = await Hub.findById(originHubId);

      if (!hub) {
        return res.status(404).json({
          success: false,
          message: "Origin hub not found",
        });
      }

      if (!hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Selected hub is not operational",
        });
      }

      const customer = await Customer.findById(req.user.id);

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      // SERVER-SIDE CHARGE CALCULATION
      const charge = Math.round(
        (50 + 20 * weightKg) *
        (serviceType === "express" ? 1.5 : 1)
      );

      const trackingId = "SP" + crypto.randomBytes(5).toString("hex").toUpperCase();

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg,
        serviceType,
        charge,
        status: "booked",
      });

      // EMIT BOOKING EVENT
      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer.email,
      });

      res.status(201).json({
        success: true,
        message: "Parcel booked successfully",
        parcel,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET LOGGED-IN CUSTOMER PARCELS
router.get(
  "/my",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      const parcels = await Parcel.find({
        customerId: req.user.id,
      })
        .populate("originHubId", "name city")
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        parcels,
      });
    } catch (error) {
      next(error);
    }
  }
);

// CANCEL PARCEL
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findById(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found",
        });
      }

      if (parcel.customerId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You cannot cancel another customer's parcel",
        });
      }

      if (parcel.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: "Only booked parcels can be cancelled",
        });
      }

      parcel.status = "cancelled";

      await parcel.save();

      res.json({
        success: true,
        message: "Parcel cancelled successfully",
        parcel,
      });
    } catch (error) {
      next(error);
    }
  }
);

// AGENT UPDATE PARCEL STATUS
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const { status } = req.body;

      const statusFlow = [
        "booked",
        "in-transit",
        "out-for-delivery",
        "delivered",
      ];

      const parcel = await Parcel.findById(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found",
        });
      }

      const currentIndex = statusFlow.indexOf(parcel.status);
      const nextIndex = statusFlow.indexOf(status);

      if (
        currentIndex === -1 ||
        nextIndex !== currentIndex + 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid status transition",
        });
      }

      parcel.status = status;

      await parcel.save();

      res.json({
        success: true,
        message: "Parcel status updated successfully",
        parcel,
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
