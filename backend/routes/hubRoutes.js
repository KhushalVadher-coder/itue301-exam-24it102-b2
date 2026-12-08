
const express = require("express");
const NodeCache = require("node-cache");

const Hub = require("../models/Hub");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

const hubCache = new NodeCache({
  stdTTL: 60,
});

// GET ALL HUBS
router.get("/", async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get("hubs:all");

    if (cachedHubs) {
      res.set("X-Cache", "HIT");

      return res.json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find();

    hubCache.set("hubs:all", hubs);

    res.set("X-Cache", "MISS");

    res.json({
      success: true,
      hubs,
    });
  } catch (error) {
    next(error);
  }
});

// AGENT TOGGLE HUB STATUS
router.patch(
  "/:id",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const hub = await Hub.findById(req.params.id);

      if (!hub) {
        return res.status(404).json({
          success: false,
          message: "Hub not found",
        });
      }

      hub.isOperational = !hub.isOperational;

      await hub.save();

      // INVALIDATE CACHE
      hubCache.del("hubs:all");

      res.json({
        success: true,
        message: "Hub status updated successfully",
        hub,
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
