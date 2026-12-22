import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("flight lookup route", () => {
  it("rejects an invalid flight query", async () => {
    const response = await GET(new Request("http://localhost/api/flight?q=!!!"));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "Invalid flight query" });
  });
});
