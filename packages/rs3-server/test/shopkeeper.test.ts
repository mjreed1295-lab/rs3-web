// The Lumbridge general store pair (content/npcs/shopkeeper.ts, shopAssistant.ts): talk that knows who it has
// met and how the Cook fares, the shop opened from talk and from "Trade", one thing bought and sold, and
// "Examine" in our words. They stand at 3214,3240 and 3214,3242 (data/rs3/spawns/captures.json).
import test from "node:test";
import assert from "node:assert/strict";
import { of, options } from "./island.ts";
import { playWorld } from "./playWorld.ts";

const SHOPKEEPER = 520, ASSISTANT = 521, STORE = { x: 3214, y: 3241, plane: 0 },
  WORK = "Is there any work in Lumbridge?", FREE = "What is this about free things?",
  SEE = "Can I see what you sell?", WHERE = "Where is everything in Lumbridge?";

test("the shopkeeper and his assistant talk, trade and examine as ours", options, async () => {
  const { world, enter } = await playWorld({ start: STORE }), me = await enter("Ann"), { player } = me;
  const look = async (npc: number) => {
    // The assistant wanders a little; ask again until she answers.
    for (let attempt = 0; attempt < 12; attempt++) {
      await me.go(STORE); me.news(); await me.examineNpc(npc);
      const said = of(me.news(), "message").map((m) => m.text);
      if (said.length === 1) return said[0];
      assert.equal(said.length, 0, `one line for ${npc}`);
    }
    assert.fail(`one line for ${npc}`);
  };

  await me.npc(SHOPKEEPER);
  // The menu comes back after each answer, so it is shown three times here.
  assert.deepEqual(await me.talk(WORK, FREE, "Goodbye."),
    Array(3).fill(`${SEE}|${FREE}|${WORK}|Goodbye.`));
  assert.match(me.heard(), /Mind the step[^]*wringing his hands[^]*free to whoever needs a start/);

  const quest = world.content.quests.get(257)!; // Cook's Assistant, begun and ended by hand
  quest.start(player);
  await me.npc(SHOPKEEPER); await me.talk(WORK, "Goodbye.");
  assert.match(me.heard(), /Back again[^]*Still running errands/);
  quest.finish(player);
  await me.npc(SHOPKEEPER); await me.talk(WORK, "Goodbye.");
  assert.match(me.heard(), /saved the Duke's birthday/);

  await me.npc(ASSISTANT);
  assert.deepEqual(await me.talk(WHERE, "Goodbye."),
    Array(2).fill(`${SEE}|What do people buy here?|${WHERE}|Goodbye.`));
  assert.match(me.heard(), /I shelved it[^]*castle is north-west[^]*door sticks/);
  await me.npc(ASSISTANT); await me.talk(WHERE, "Goodbye.");
  assert.match(me.heard(), /Hello again/);

  // The shop from talk, then one thing bought and sold; "Trade" on either of them opens the same shop.
  // Ann starts with things in her backpack, so count what changes rather than what is there.
  const held = () => player.backpack.items.map((i) => `${i.id}x${i.amount}`).sort();
  const before = held();
  player.coinPouch.add(995, 10_000);
  await me.npc(SHOPKEEPER); await me.talk(SEE);
  assert.ok(player.screen.isOpen(1265), "the shop opens from talk");
  await me.click("1265:20", 0, 2); // buy one of the first thing it sells
  const bought = held().filter((h) => !before.includes(h));
  assert.equal(bought.length, 1, "one new thing bought");
  const boughtId = Number(bought[0].split("x")[0]);
  await me.click("1265:32"); // the Sell tab
  await me.click("1265:20", player.backpack.slots.findIndex((s) => s?.id === boughtId), 2);
  assert.deepEqual(held(), before, "and sold back again");
  await me.click("1265:217"); // the cross
  await me.npc(ASSISTANT, "Trade");
  assert.ok(player.screen.isOpen(1265), "the assistant trades too");
  await me.click("1265:217"); // the cross

  assert.match(await look(SHOPKEEPER), /remembers what the other half still owes/);
  assert.match(await look(ASSISTANT), /keeps the shelves straight/);
});
