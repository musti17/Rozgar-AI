import express, { Request, Response } from "express";
import supabase from "../config/supabase"; // your TS client

const router = express.Router();

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { phone, name, skills, location, experience_years } = req.body as {
      phone: string;
      name: string;
      skills: string[];
      location: string;
      experience_years?: number;
    };

    // Check if worker exists
    const { data: existing, error: existingError } = await supabase
      .from("workers")
      .select("*")
      .eq("phone", phone)
      .maybeSingle();

    if (existingError) throw existingError;

    if (existing) {
      return res.json({
        success: true,
        message: "Worker already registered",
        worker: existing,
      });
    }

    // Create new worker
    const { data, error } = await supabase
      .from("workers")
      .insert([{ phone, name, skills, location, experience_years }])
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, worker: data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});



export default router;
