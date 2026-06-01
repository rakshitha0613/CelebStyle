import { Router } from "express";
import type { Request, Response } from "express";
import { orderStore } from "./orders.js";

export type ReturnStatus = "requested" | "approved" | "rejected" | "refunded";

export type ReturnEntry = {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  reason: "size_issue" | "quality_issue" | "wrong_item" | "other";
  description: string;
  status: ReturnStatus;
  refundAmount: number;
  createdAt: string;
  updatedAt: string;
};

export const returnStore: ReturnEntry[] = [];
export const returnsRouter = Router();

// POST /api/returns — initiate return
returnsRouter.post("/", (req: Request, res: Response) => {
  const { orderId, reason, description } = req.body;
  if (!orderId || !reason) {
    res.status(400).json({ message: "orderId and reason are required" });
    return;
  }
  const order = orderStore.find((o) => o.id === orderId);
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }
  if (order.status !== "delivered") {
    res.status(400).json({ message: "Returns can only be initiated for delivered orders" });
    return;
  }
  const existing = returnStore.find((r) => r.orderId === orderId);
  if (existing) {
    res.status(409).json({ message: "Return already requested for this order" });
    return;
  }
  const entry: ReturnEntry = {
    id: `ret-${Date.now()}`,
    orderId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    reason,
    description: description || "",
    status: "requested",
    refundAmount: order.total,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  returnStore.push(entry);
  res.status(201).json({ data: entry });
});

// GET /api/returns — list all
returnsRouter.get("/", (_req: Request, res: Response) => {
  res.json({ data: returnStore });
});

// GET /api/returns/:id
returnsRouter.get("/:id", (req: Request, res: Response) => {
  const entry = returnStore.find((r) => r.id === req.params.id);
  if (!entry) { res.status(404).json({ message: "Return not found" }); return; }
  res.json({ data: entry });
});

// PATCH /api/returns/:id/status — admin approves/rejects/refunds
returnsRouter.patch("/:id/status", (req: Request, res: Response) => {
  const entry = returnStore.find((r) => r.id === req.params.id);
  if (!entry) { res.status(404).json({ message: "Return not found" }); return; }
  const { status } = req.body as { status: ReturnStatus };
  if (!status) { res.status(400).json({ message: "status required" }); return; }
  entry.status = status;
  entry.updatedAt = new Date().toISOString();
  res.json({ data: entry });
});
