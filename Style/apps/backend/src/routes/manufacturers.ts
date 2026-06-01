import { Router } from "express";
import type { Request, Response } from "express";
import {
  createManufacturerInDatabase,
  deleteManufacturerFromDatabase,
  findManufacturerFromDatabase,
  findManufacturersFromDatabase,
  updateManufacturerInDatabase,
} from "../data/catalogue-db.js";
import { manufacturerRecords } from "../data/manufacturers.js";

export type Manufacturer = {
  id: string;
  name: string;
  location: string;
  rating: number;
  contactEmail: string;
  verified: boolean;
  specialties: string[];
};

export const manufacturerStore: Manufacturer[] = [...manufacturerRecords];

export const manufacturersRouter = Router();

manufacturersRouter.get("/", async (req: Request, res: Response) => {
  const databaseResults = await findManufacturersFromDatabase(req.query.includeUnapproved === "true");
  if (databaseResults) {
    res.json({ data: databaseResults });
    return;
  }
  res.json({ data: manufacturerStore });
});

manufacturersRouter.get("/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const databaseItem = await findManufacturerFromDatabase(id, req.query.includeUnapproved === "true");
  if (databaseItem) {
    res.json({ data: databaseItem });
    return;
  }
  const item = manufacturerStore.find((m) => m.id === id);
  if (!item) { res.status(404).json({ message: "Manufacturer not found" }); return; }
  res.json({ data: item });
});

manufacturersRouter.post("/", async (req: Request, res: Response) => {
  const { name, location, rating, contactEmail, verified, specialties } = req.body;
  if (!name || !location || !contactEmail) {
    res.status(400).json({ message: "name, location, and contactEmail are required" });
    return;
  }
  const databaseItem = await createManufacturerInDatabase({
    ...req.body,
    verificationStatus: req.body.verificationStatus || "draft",
  });
  if (databaseItem) {
    res.status(201).json({ data: databaseItem });
    return;
  }
  const newItem: Manufacturer = {
    id: `mfr-${Date.now()}`,
    name,
    location,
    rating: Number(rating) || 4.0,
    contactEmail,
    verified: Boolean(verified),
    specialties: Array.isArray(specialties) ? specialties : []
  };
  manufacturerStore.push(newItem);
  res.status(201).json({ data: newItem });
});

manufacturersRouter.put("/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const databaseItem = await updateManufacturerInDatabase(id, req.body);
  if (databaseItem) {
    res.json({ data: databaseItem });
    return;
  }
  const idx = manufacturerStore.findIndex((m) => m.id === id);
  if (idx === -1) { res.status(404).json({ message: "Manufacturer not found" }); return; }
  manufacturerStore[idx] = { ...manufacturerStore[idx], ...req.body, id: req.params.id };
  res.json({ data: manufacturerStore[idx] });
});

manufacturersRouter.delete("/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const databaseDeleted = await deleteManufacturerFromDatabase(id);
  if (databaseDeleted) {
    res.json({ message: "Deleted" });
    return;
  }
  const idx = manufacturerStore.findIndex((m) => m.id === id);
  if (idx === -1) { res.status(404).json({ message: "Manufacturer not found" }); return; }
  manufacturerStore.splice(idx, 1);
  res.json({ message: "Deleted" });
});
