"use client";
import { configureEcho, echoIsConfigured } from "@laravel/echo-react";
import Pusher from "pusher-js";

export function setupEcho() {
  if (typeof window === "undefined" || echoIsConfigured()) return;
  window.Pusher = Pusher;
  configureEcho({
    broadcaster: "reverb",
    key: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
    wsHost: process.env.NEXT_PUBLIC_REVERB_HOST,
    wsPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT || 8080),
    wssPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT || 443),
    forceTLS: process.env.NEXT_PUBLIC_REVERB_SCHEME === "https",
    enabledTransports: ["ws", "wss"],
    authEndpoint: "/api/broadcasting/auth",
  });
}
setupEcho();
