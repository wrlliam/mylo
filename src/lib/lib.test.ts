import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPin, hashPin } from "./auth/pin";
import { choreState, turnStart, weekStart } from "./chores";
import { postIdea } from "./ideas";
import { LOOKS, STAGES, contrast, inkOn, stageForAge } from "./screen";
import { resolveScreen, screenSchema } from "./screen-schema";

const at = (s: string) => new Date(s);
const now = at("2026-12-24T10:00:00"); // a Thursday

test("weeks start on Monday, also on a Sunday", () => {
  assert.deepEqual(weekStart(now), at("2026-12-21T00:00:00"));
  assert.deepEqual(weekStart(at("2026-12-27T23:59:00")), at("2026-12-21T00:00:00"));
  assert.deepEqual(weekStart(at("2026-12-28T00:00:00")), at("2026-12-28T00:00:00"));
});

test("a chore comes back when its next turn starts", () => {
  const yesterday = [{ status: "approved", submittedAt: at("2026-12-23T18:00:00") }];
  assert.equal(choreState("daily", yesterday, now), "todo");
  assert.equal(choreState("weekly", yesterday, now), "done");
  assert.equal(choreState("monthly", yesterday, now), "done");
  assert.equal(choreState("none", yesterday, at("2028-01-01T00:00:00")), "done");
  assert.deepEqual(turnStart("monthly", now), at("2026-12-01T00:00:00"));
});

test("the latest attempt decides", () => {
  const rejected = { status: "rejected", submittedAt: at("2026-12-24T08:00:00") };
  const again = { status: "submitted", submittedAt: at("2026-12-24T09:00:00") };
  assert.equal(choreState("daily", [], now), "todo");
  assert.equal(choreState("daily", [rejected], now), "retry");
  assert.equal(choreState("daily", [again, rejected], now), "waiting");
});

test("the screen follows age until a parent customises it", () => {
  assert.equal(stageForAge(6).id, "little");
  assert.equal(stageForAge(7).id, "explorer");
  assert.equal(stageForAge(12).id, "teen");
  assert.equal(stageForAge(null).id, "explorer");
  const custom = { ...STAGES[2].screen, currency: "coins" };
  assert.deepEqual(resolveScreen(custom, 4), custom);
  assert.deepEqual(resolveScreen({ junk: true }, 4), STAGES[0].screen);
});

test("built-in stages are valid, and bad input is refused", () => {
  const base = STAGES[0].screen;
  for (const s of STAGES) assert.ok(screenSchema.safeParse(s.screen).success, s.id);
  assert.ok(!screenSchema.safeParse({ ...base, blocks: ["buddy"] }).success);
  assert.ok(!screenSchema.safeParse({ ...base, blocks: ["chores", "chores"] }).success);
  assert.ok(!screenSchema.safeParse({ ...base, background: "red;} body{display:none" }).success);
});

test("a screen saved before the newer settings existed still counts, and looks the same", () => {
  const { symbol, corners, cheer, choresName, rewardsName, kidLook, ...old } = { ...STAGES[1].screen, currency: "coins" };
  assert.ok([symbol, corners, cheer, choresName, rewardsName, kidLook].every((v) => v !== undefined));
  assert.deepEqual(resolveScreen(old, 4), {
    ...old,
    symbol: "star",
    corners: "round",
    cheer: "",
    choresName: "Chores",
    rewardsName: "Rewards",
    kidLook: false,
  });
});

test("a child's look goes over the screen, only while the parent allows it", () => {
  const look = { scene: "snow", background: "#dcebf5", accent: "#1f5f8f", font: "mono", symbol: "gem" };
  const base = STAGES[1].screen;
  assert.deepEqual(resolveScreen(null, 9, look), { ...base, ...look });
  assert.deepEqual(resolveScreen({ ...base, kidLook: false }, 9, look), { ...base, kidLook: false });
  assert.deepEqual(resolveScreen(null, 9, { ...look, background: "red;}" }), base);
  // Nothing outside the look can come along.
  assert.deepEqual(resolveScreen(null, 9, { ...look, greeting: "hacked", sounds: false }), { ...base, ...look });
});

test("text stays readable on every colour", () => {
  assert.equal(inkOn("#ffffff"), "#171717");
  assert.equal(inkOn("#101011"), "#ffffff");
  for (const c of ["#777777", "#ff0000", "#00ff00", "#0000ff", ...LOOKS.flatMap((l) => [l.background, l.accent])]) {
    assert.ok(contrast(c, inkOn(c)) >= 4.2, c);
  }
});

test("wrong PINs make you wait, longer each time, and the right one resets it", async () => {
  const hash = await hashPin("1234");
  const minute = 60_000;
  const guess = (pin: string, at: number, who = "kid") => checkPin(who, pin, hash, at);

  for (let i = 0; i < 5; i++) assert.equal(await guess("0000", 0), false);
  await assert.rejects(guess("1234", minute - 1), /Try again in 1 minute$/);
  assert.equal(await guess("1234", 0, "sister"), true); // only the one guessed at waits

  assert.equal(await guess("0000", minute), false);
  await assert.rejects(guess("1234", minute + 1), /Try again in 2 minutes$/);
  assert.equal(await guess("1234", 3 * minute), true);
  assert.equal(await guess("0000", 3 * minute), false);
  assert.equal(await guess("1234", 3 * minute), true);
});

test("guesses sent all at once are limited too", async () => {
  const hash = await hashPin("1234");
  const results = await Promise.allSettled(Array.from({ length: 20 }, () => checkPin("burst", "0000", hash)));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 5);
});

test("ideas reach Discord without pinging anyone, a few per hour for each parent", async (t) => {
  const realFetch = globalThis.fetch;
  t.after(() => void (globalThis.fetch = realFetch));
  const bodies: string[] = [];
  let status = 204;
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    bodies.push(init.body as string);
    return new Response(null, { status });
  }) as typeof fetch;
  const post = (text: string, at = 0, who = "mum") => postIdea("https://discord.test/hook", who, text, at);

  await post("  @everyone more dinosaurs ");
  assert.deepEqual(JSON.parse(bodies[0]), { embeds: [{ title: "New idea for Mylo", description: "@everyone more dinosaurs" }] });
  await assert.rejects(post("   "), /Write 1 to 1000/);
  await assert.rejects(post("x".repeat(1001)), /Write 1 to 1000/);

  status = 500; // a failed one does not use up a turn
  await assert.rejects(post("lost"), /Could not send it/);
  status = 204;
  for (let i = 0; i < 4; i++) await post("more");
  await assert.rejects(post("too many"), /in an hour/);
  await post("someone else", 0, "dad");
  await post("later", 60 * 60_000);
});
