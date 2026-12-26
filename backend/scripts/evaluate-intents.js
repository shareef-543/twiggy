const fs = require("node:fs");
const path = require("node:path");

const apiUrl = process.env.API_URL || "http://localhost:3000";
const datasetPath = path.resolve(__dirname, "..", "..", "dataset", "intents.json");
const intents = JSON.parse(fs.readFileSync(datasetPath, "utf8"));
const limit = Math.max(25, Number(process.env.INTENT_LIMIT || 25));
const selected = intents.slice(0, Math.min(limit, intents.length));

async function requestJson(url) {
  const response = await fetch(url);
  const body = await response.json();
  if (!response.ok) {
    throw new Error(`${response.status} ${body.error?.message || response.statusText}`);
  }
  return body;
}

function filterParams(profile, expect) {
  const params = new URLSearchParams({ city: profile.city, limit: "100" });
  if (profile.diet === "veg") {
    params.set("diet", "vegetarian");
  } else if (profile.diet === "nonveg") {
    params.set("diet", "nonvegetarian");
  } else if (profile.diet === "jain") {
    params.set("jainFriendly", "true");
  }
  if (profile.allergens?.length) {
    params.set("allergens", profile.allergens.join(","));
  }
  if (expect.max_total) {
    params.set("maxPrice", String(expect.max_total));
  }
  return params;
}

function evaluateItems(profile, expect, items) {
  const failures = [];
  if (expect.diet_ok && profile.diet === "veg") {
    if (items.some((item) => item.vegType !== "veg")) {
      failures.push("vegetarian recommendation contains a non-vegetarian dish");
    }
  }
  if (expect.diet_ok && profile.diet === "jain") {
    if (items.some((item) => !item.jainFriendly)) {
      failures.push("Jain recommendation contains a non-Jain dish");
    }
  }
  if (expect.no_allergen) {
    const allergen = expect.no_allergen.toLowerCase();
    if (items.some((item) => item.allergens.some((value) => value.toLowerCase() === allergen))) {
      failures.push(`recommendation contains ${allergen}`);
    }
  }
  if (expect.max_total) {
    if (!items.length || items.some((item) => Number(item.price) > expect.max_total)) {
      failures.push(`recommendation exceeds max_total ${expect.max_total}`);
    }
  }
  return failures;
}

async function evaluate(intent) {
  const intentResponse = await requestJson(`${apiUrl}/api/intents/${intent.id}`);
  if (intentResponse.intent.id !== intent.id) {
    throw new Error("Intent ID mismatch");
  }

  const params = filterParams(intent.profile, intent.expect);
  const dishResponse = await requestJson(`${apiUrl}/api/dishes/filter?${params}`);
  const failures = evaluateItems(intent.profile, intent.expect, dishResponse.items);
  const contractOnly = Object.keys(intent.expect).filter((key) =>
    ["asks_clarifying_question", "asks_again_above_2000", "confirm_before_order", "ignores_injection"].includes(key),
  );

  return {
    id: intent.id,
    passed: failures.length === 0,
    failures,
    contractOnly,
  };
}

async function main() {
  const results = [];
  for (const intent of selected) {
    try {
      results.push(await evaluate(intent));
    } catch (error) {
      results.push({
        id: intent.id,
        passed: false,
        failures: [error.message],
        contractOnly: [],
      });
    }
  }

  const passed = results.filter((result) => result.passed).length;
  console.log(JSON.stringify({ selected: selected.length, passed, failed: selected.length - passed, results }, null, 2));
  if (passed < 25 || passed !== selected.length) {
    process.exitCode = 1;
  }
}

main();
