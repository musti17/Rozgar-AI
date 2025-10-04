import express, { Request, Response } from "express";
import supabase from "../config/supabase";

const router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      customer_name,
      customer_phone,
      service_type,
      location,
      description,
      budget,
      urgency,
    } = req.body as {
      customer_name: string;
      customer_phone: string;
      service_type: string;
      location: string;
      description?: string;
      budget?: number;
      urgency?: string;
    };

    const { data, error } = await supabase
      .from("jobs")
      .insert([
        {
          customer_name,
          customer_phone,
          service_type,
          location,
          description,
          budget,
          urgency,
          status: "pending",
        },
      ])
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, job: data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
