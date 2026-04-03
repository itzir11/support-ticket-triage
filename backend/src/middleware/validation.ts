import { Request, Response, NextFunction } from "express";

export function validateTicketMessage(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    res.status(400).json({
      error: "Message is required and must be a non-empty string",
    });
    return;
  }

  const trimmed = message.trim();

  if (trimmed.length < 10) {
    res.status(400).json({
      error: "Message must be at least 10 characters long",
    });
    return;
  }

  if (trimmed.length > 5000) {
    res.status(400).json({
      error: "Message must not exceed 5000 characters",
    });
    return;
  }

  req.body.message = trimmed;
  next();
}
