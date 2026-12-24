"use client";

import { useEffect } from "react";
import { sawReport } from "../actions";

/** Opening a report also marks its notification as read. */
export function MarkSeen({ id }: { id: number }) {
  useEffect(() => {
    // If this fails, the notification only stays unread.
    sawReport(id).catch(() => {});
  }, [id]);
  return null;
}
