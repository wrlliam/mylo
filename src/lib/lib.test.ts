import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPin, hashPin } from "./auth/pin";
import { BADGES, NO_STATS, bestWeek, earnedBadges } from "./badges";
import { WEAR, wearing } from "./buddy";
import { choreState, isOnDay, isPaused, offsetFor, partNow, turnStart, weekStart, whoseTurn } from "./chores";
import { postIdea } from "./ideas";
import { cleanJpeg } from "./jpeg";
import { LOOKS, STAGES, contrast, inkOn, stageForAge } from "./screen";
import { resolveScreen, screenSchema } from "./screen-schema";
import { BONUSES, STARTERS } from "./starters";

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

const day = (n: number, hour = 10) => new Date(2026, 11, 21 + n, hour); // 0 = Monday 21 December
const shared = (rotation: string, days: number[] | null = null, recurringType = "daily") => ({ recurringType, days, rotation, rotationOffset: 0 });

test("a chore with days is only on those days", () => {
  const chore = { recurringType: "daily", days: [0, 2, 4] };
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((d) => isOnDay(chore, day(d))), [true, false, true, false, true, false, false]);
  assert.ok(isOnDay({ recurringType: "daily", days: null }, day(1)));
  assert.ok(isOnDay({ recurringType: "weekly", days: [0] }, day(1))); // left over from when it was daily
});

test("turns go round by day, by week and by month", () => {
  const order = (chore: ReturnType<typeof shared>, dates: Date[], kids = ["mia", "theo"]) => dates.map((d) => whoseTurn(chore, kids, d));
  const [a, b] = order(shared("day"), [day(0), day(1)]);
  assert.notEqual(a, b);
  assert.deepEqual(order(shared("day"), [day(2), day(3), day(6), day(7)]), [a, b, a, b]); // also from Sunday to Monday
  assert.equal(new Set(order(shared("day"), [day(0), day(1), day(2)], ["mia", "theo", "ada"])).size, 3);

  // With two children, Monday, Wednesday and Friday have to alternate as well, and so does the Monday after.
  const [mon, wed, fri, next] = order(shared("day", [0, 2, 4]), [day(0), day(2), day(4), day(7)]);
  assert.deepEqual([mon, wed, fri, next], [mon, wed, mon, wed]);
  assert.notEqual(mon, wed);
  assert.equal(whoseTurn(shared("day", [0, 2, 4]), ["mia", "theo"], day(1)), wed); // Tuesday already shows who is next
  assert.equal(whoseTurn(shared("day", [0, 2, 4]), ["mia", "theo"], day(5)), next);

  const [w1, w1end, w2] = order(shared("week"), [day(0, 0), day(6, 23), day(7, 0)]);
  assert.equal(w1, w1end);
  assert.notEqual(w1, w2);
  // Every week of a year, clock changes included.
  const weeks = Array.from({ length: 53 }, (_, i) => whoseTurn(shared("week"), ["mia", "theo"], new Date(2026, 0, 5 + i * 7)));
  assert.ok(weeks.every((kid, i) => i === 0 || kid !== weeks[i - 1]));

  const [dec, jan] = order(shared("month", null, "monthly"), [day(0), new Date(2027, 0, 1)]);
  assert.notEqual(dec, jan);
  assert.equal(whoseTurn({ ...shared("day"), rotation: null }, ["mia"], day(0)), null);
  assert.equal(whoseTurn(shared("day", null, "none"), ["mia"], day(0)), null);
  assert.equal(whoseTurn(shared("day"), [], day(0)), null);
});

test("a parent can say whose turn it is now", () => {
  const kids = ["mia", "theo", "ada"];
  for (const rotation of ["day", "week", "month"]) {
    for (const [i, kid] of kids.entries()) {
      const chore = shared(rotation, rotation === "day" ? [1, 3] : null);
      assert.equal(whoseTurn({ ...chore, rotationOffset: offsetFor(chore, i, kids.length, day(1)) }, kids, day(1)), kid);
    }
  }
});

test("a break ends on the morning of its day", () => {
  assert.ok(isPaused("2026-12-25", at("2026-12-24T23:59:00")));
  assert.ok(!isPaused("2026-12-25", at("2026-12-25T00:00:00")));
  assert.ok(!isPaused(null));
  assert.deepEqual([6, 12, 17, 18, 23].map((h) => partNow(day(0, h))), ["morning", "afternoon", "afternoon", "evening", "evening"]);
});

test("badges come from what was done", () => {
  assert.deepEqual(earnedBadges(NO_STATS), []);
  assert.deepEqual(earnedBadges({ ...NO_STATS, chores: 10 }).map((b) => b.id), ["first", "ten"]);
  assert.equal(bestWeek([]), 0);
  // Twice on Monday counts once, and Sunday and the Monday after are two weeks.
  assert.equal(bestWeek([day(0), day(0, 18), day(1), day(6), day(7)]), 3);
  assert.equal(bestWeek([0, 1, 2, 3, 4, 5, 6].map((d) => day(d))), 7);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
});

test("the buddy wears the newest thing it has, or what the child picked", () => {
  const auto = { buddyHat: null, buddyItem: null };
  assert.deepEqual(wearing(0, auto), { hat: null, item: null });
  assert.deepEqual(wearing(15, auto), { hat: "cap", item: "balloon" });
  assert.deepEqual(wearing(15, { buddyHat: "party", buddyItem: "none" }), { hat: "party", item: null });
  assert.deepEqual(wearing(15, { buddyHat: "crown", buddyItem: null }), { hat: "cap", item: "balloon" }); // not earned
  assert.ok(WEAR.every((w, i) => i === 0 || w.chores > WEAR[i - 1].chores));
});

test("there is a ready-made list for every age, without mix-ups", () => {
  assert.deepEqual(Object.keys(STARTERS), STAGES.map((s) => s.id));
  const ids = Object.values(STARTERS).flatMap((l) => [...l.chores, ...l.rewards].map((x) => x.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(BONUSES.map((b) => b.title)).size, BONUSES.length);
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
  const { symbol, corners, cheer, choresName, rewardsName, badges, buddyGrows, ...old } = { ...STAGES[1].screen, currency: "coins" };
  assert.ok([symbol, corners, cheer, choresName, rewardsName, badges, buddyGrows].every((v) => v !== undefined));
  assert.deepEqual(resolveScreen(old, 4), {
    ...old,
    symbol: "star",
    corners: "round",
    cheer: "",
    choresName: "Chores",
    rewardsName: "Rewards",
    badges: false,
    buddyGrows: false,
  });
});

test("a child's look goes over the screen, and brings nothing else along", () => {
  const look = { scene: "snow", background: "#dcebf5", accent: "#1f5f8f", font: "mono", symbol: "gem" };
  const base = STAGES[1].screen;
  assert.deepEqual(resolveScreen(null, 9, look), { ...base, ...look });
  assert.deepEqual(resolveScreen(null, 9, null), base);
  // Screens saved when this was still a screen setting.
  assert.deepEqual(resolveScreen({ ...base, kidLook: true }, 9), base);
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

test("a photo keeps only its picture", () => {
  const photo = Buffer.from(
    "/9j/2wBDABsSFBcUERsXFhceHBsgKEIrKCUlKFE6PTBCYFVlZF9VXVtqeJmBanGQc1tdhbWGkJ6jq62rZ4C8ybqmx5moq6T/2wBDARweHigjKE4rK06kbl1upKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKT/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABAb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCAANSP/9k=",
    "base64"
  );
  const clean = cleanJpeg(photo)!;
  // What a phone adds: a block with the place, a comment, and more after the end.
  const block = (marker: number, text: string) => Buffer.concat([Buffer.from([0xff, marker, 0, text.length + 2]), Buffer.from(text)]);
  const phone = Buffer.concat([photo.subarray(0, 2), block(0xe1, "Exif 51.5 N"), block(0xfe, "hello"), photo.subarray(2), Buffer.from("<script>")]);
  assert.deepEqual(cleanJpeg(phone), clean);
  assert.deepEqual(cleanJpeg(clean), clean);

  assert.equal(cleanJpeg(photo.subarray(0, -2)), null); // cut off
  assert.equal(cleanJpeg(Buffer.from([0xff, 0xd8, 0xff, 0xd9])), null); // no picture in it
  for (const other of ["", "<html><script>alert(1)</script></html>", "\x89PNG\r\n\x1a\n"]) assert.equal(cleanJpeg(Buffer.from(other, "latin1")), null);
});

test("a PIN is 4 to 8 digits", async () => {
  for (const pin of ["", "123", "123456789", "12a4", " 1234"]) await assert.rejects(hashPin(pin), /4 to 8 digits/);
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
