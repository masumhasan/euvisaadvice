import assert from "node:assert/strict";
import test from "node:test";
import { formatDuration, formatPrice } from "./format.ts";

test("formatPrice: free items read Free, whole euros drop the cents", () => {
  assert.equal(formatPrice(0), "Free");
  assert.equal(formatPrice(9900, "eur"), "€99");
  assert.equal(formatPrice(2950, "eur"), "€29.50");
});

test("formatDuration: rounds to minutes, empty when unknown", () => {
  assert.equal(formatDuration(0), "");
  assert.equal(formatDuration(74), "1 min");
  assert.equal(formatDuration(3900), "1h 05m");
});
