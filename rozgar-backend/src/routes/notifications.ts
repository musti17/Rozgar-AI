import express, { Request, Response } from "express";
import supabase from "../config/supabase";
import twilioClient from "../config/twilio";

const router = express.Router();

/**
 * @route POST /notifications/send
 * @description
 * Event-driven endpoint that sends an SMS notification to a worker
 * when a job-related event occurs (e.g., job assigned).
 *
 * Workflow:
 *  1. Accepts worker_id, job_id, worker_phone, and message in request body.
 *  2. Uses Twilio API to send an SMS to the worker.
 *  3. Logs the notification into Supabase `notifications` table for auditing.
 *
 * @example
 * POST /notifications/send
 * {
 *   "worker_id": "uuid-string",
 *   "job_id": "uuid-string",
 *   "worker_phone": "+15555555555",
 *   "message": "You have been assigned a new job!"
 * }
 *
 * @returns {Object} JSON response:
 * {
 *   "success": true,
 *   "message": "Notification sent"
 * }
 */
router.post("/send", async (req: Request, res: Response) => {
  try {
    const { worker_id, job_id, worker_phone, message } = req.body as {
      worker_id: string;
      job_id: string;
      worker_phone: string;
      message: string;
    };

    // Send SMS via Twilio
    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: worker_phone,
    });

    // Log notification in Supabase
    await supabase.from("notifications").insert([
      {
        worker_id,
        job_id,
        message,
        status: "sent",
      },
    ]);

    res.json({ success: true, message: "Notification sent" });
  } catch (error: any) {
    console.error("Error sending notification:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
