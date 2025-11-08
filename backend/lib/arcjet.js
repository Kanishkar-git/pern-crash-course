import arcjet, { tokenBucket, shield } from "@arcjet/node";
import "dotenv/config";

export const aj = arcjet({
  key: process.env.ARCJET_KEY,
  env: process.env.ARCJET_ENV || "development",
  characteristics: [], // ✅ fixes localhost issue
  rules: [
    shield({ mode: "LIVE" }),

    // ✅ detectBot completely removed
    // ✅ no bot detection rules at all

    tokenBucket({
      mode: "LIVE",
      refillRate: 30,
      interval: 5,
      capacity: 20
    })
  ]
});
