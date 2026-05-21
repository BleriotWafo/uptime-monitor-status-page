import express from "express";
import { checkWebsite } from "../services/checker.service.js";
import { getDatabase } from "../database/db.js";

const router = express.Router();

// GET all monitors
router.get("/", async (req, res) => {
  try {
    const db = await getDatabase();

    const monitors = await db.all(`
      SELECT * FROM monitors
      ORDER BY createdAt DESC
    `);

    res.json({
      success: true,
      count: monitors.length,
      data: monitors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch monitors",
      error: error.message
    });
  }
});

// POST create new monitor
router.post("/", async (req, res) => {
  try {
    const { name, url } = req.body;

    if (!name || !url) {
      return res.status(400).json({
        success: false,
        message: "Name and URL are required"
      });
    }

    const db = await getDatabase();

    const createdAt = new Date().toISOString();

    const result = await db.run(
      `
      INSERT INTO monitors (
        name,
        url,
        status,
        statusCode,
        responseTime,
        lastChecked,
        error,
        createdAt
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [name, url, "unknown", null, null, null, null, createdAt]
    );

    const newMonitor = await db.get(
      `SELECT * FROM monitors WHERE id = ?`,
      result.lastID
    );

    res.status(201).json({
      success: true,
      message: "Monitor created successfully",
      data: newMonitor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create monitor",
      error: error.message
    });
  }
});

// GET check all monitors
router.get("/check/all", async (req, res) => {
  try {
    const db = await getDatabase();

    const monitors = await db.all(`SELECT * FROM monitors`);

    const updatedMonitors = [];

    for (const monitor of monitors) {
      const checkResult = await checkWebsite(monitor.url);

      await db.run(
        `
        UPDATE monitors
        SET
          status = ?,
          statusCode = ?,
          responseTime = ?,
          lastChecked = ?,
          error = ?
        WHERE id = ?
        `,
        [
          checkResult.status,
          checkResult.statusCode,
          checkResult.responseTime,
          checkResult.lastChecked,
          checkResult.error,
          monitor.id
        ]
      );

      await db.run(
        `
        INSERT INTO check_history (
          monitorId,
          status,
          statusCode,
          responseTime,
          error,
          checkedAt
        )
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          monitor.id,
          checkResult.status,
          checkResult.statusCode,
          checkResult.responseTime,
          checkResult.error,
          checkResult.lastChecked
        ]
      );

      const updatedMonitor = await db.get(
        `SELECT * FROM monitors WHERE id = ?`,
        monitor.id
      );

      updatedMonitors.push(updatedMonitor);
    }

    res.json({
      success: true,
      message: "All monitors checked successfully",
      count: updatedMonitors.length,
      data: updatedMonitors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to check monitors",
      error: error.message
    });
  }
});

// GET uptime statistics for all monitors
router.get("/stats/all", async (req, res) => {
  try {
    const db = await getDatabase();

    const monitors = await db.all(`
      SELECT * FROM monitors
      ORDER BY createdAt DESC
    `);

    const stats = [];

    for (const monitor of monitors) {
      const totalResult = await db.get(
        `
        SELECT COUNT(*) as totalChecks
        FROM check_history
        WHERE monitorId = ?
        `,
        monitor.id
      );

      const onlineResult = await db.get(
        `
        SELECT COUNT(*) as onlineChecks
        FROM check_history
        WHERE monitorId = ? AND status = 'online'
        `,
        monitor.id
      );

      const averageResult = await db.get(
        `
        SELECT AVG(responseTime) as averageResponseTime
        FROM check_history
        WHERE monitorId = ? AND responseTime IS NOT NULL
        `,
        monitor.id
      );

      const totalChecks = totalResult.totalChecks;
      const onlineChecks = onlineResult.onlineChecks;
      const offlineChecks = totalChecks - onlineChecks;

      const uptimePercentage =
        totalChecks === 0
          ? null
          : Number(((onlineChecks / totalChecks) * 100).toFixed(2));

      stats.push({
        monitorId: monitor.id,
        name: monitor.name,
        url: monitor.url,
        currentStatus: monitor.status,
        totalChecks,
        onlineChecks,
        offlineChecks,
        uptimePercentage,
        averageResponseTime: averageResult.averageResponseTime
          ? Math.round(averageResult.averageResponseTime)
          : null,
        lastChecked: monitor.lastChecked
      });
    }

    res.json({
      success: true,
      count: stats.length,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to calculate monitor statistics",
      error: error.message
    });
  }
});

// GET uptime statistics for one monitor
router.get("/:id/uptime", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const db = await getDatabase();

    const monitor = await db.get(
      `SELECT * FROM monitors WHERE id = ?`,
      id
    );

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found"
      });
    }

    const totalResult = await db.get(
      `
      SELECT COUNT(*) as totalChecks
      FROM check_history
      WHERE monitorId = ?
      `,
      id
    );

    const onlineResult = await db.get(
      `
      SELECT COUNT(*) as onlineChecks
      FROM check_history
      WHERE monitorId = ? AND status = 'online'
      `,
      id
    );

    const averageResult = await db.get(
      `
      SELECT AVG(responseTime) as averageResponseTime
      FROM check_history
      WHERE monitorId = ? AND responseTime IS NOT NULL
      `,
      id
    );

    const totalChecks = totalResult.totalChecks;
    const onlineChecks = onlineResult.onlineChecks;
    const offlineChecks = totalChecks - onlineChecks;

    const uptimePercentage =
      totalChecks === 0
        ? null
        : Number(((onlineChecks / totalChecks) * 100).toFixed(2));

    res.json({
      success: true,
      data: {
        monitorId: monitor.id,
        name: monitor.name,
        url: monitor.url,
        currentStatus: monitor.status,
        totalChecks,
        onlineChecks,
        offlineChecks,
        uptimePercentage,
        averageResponseTime: averageResult.averageResponseTime
          ? Math.round(averageResult.averageResponseTime)
          : null,
        lastChecked: monitor.lastChecked
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to calculate uptime",
      error: error.message
    });
  }
});



// GET one monitor history
router.get("/:id/history", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const db = await getDatabase();

    const monitor = await db.get(
      `SELECT * FROM monitors WHERE id = ?`,
      id
    );

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found"
      });
    }

    const history = await db.all(
      `
      SELECT * FROM check_history
      WHERE monitorId = ?
      ORDER BY checkedAt DESC
      LIMIT 50
      `,
      id
    );

    res.json({
      success: true,
      monitor,
      count: history.length,
      data: history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch monitor history",
      error: error.message
    });
  }
});

// GET check one monitor
router.get("/:id/check", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const db = await getDatabase();

    const monitor = await db.get(
      `SELECT * FROM monitors WHERE id = ?`,
      id
    );

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found"
      });
    }

    const checkResult = await checkWebsite(monitor.url);

    await db.run(
      `
      UPDATE monitors
      SET
        status = ?,
        statusCode = ?,
        responseTime = ?,
        lastChecked = ?,
        error = ?
      WHERE id = ?
      `,
      [
        checkResult.status,
        checkResult.statusCode,
        checkResult.responseTime,
        checkResult.lastChecked,
        checkResult.error,
        id
      ]
    );

    await db.run(
      `
      INSERT INTO check_history (
        monitorId,
        status,
        statusCode,
        responseTime,
        error,
        checkedAt
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        id,
        checkResult.status,
        checkResult.statusCode,
        checkResult.responseTime,
        checkResult.error,
        checkResult.lastChecked
      ]
    );

    const updatedMonitor = await db.get(
      `SELECT * FROM monitors WHERE id = ?`,
      id
    );

    res.json({
      success: true,
      message: "Monitor checked successfully",
      data: updatedMonitor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to check monitor",
      error: error.message
    });
  }
});

// DELETE monitor
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const db = await getDatabase();

    const monitor = await db.get(
      `SELECT * FROM monitors WHERE id = ?`,
      id
    );

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found"
      });
    }

    await db.run(`DELETE FROM monitors WHERE id = ?`, id);

    res.json({
      success: true,
      message: "Monitor deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete monitor",
      error: error.message
    });
  }
});



export default router;