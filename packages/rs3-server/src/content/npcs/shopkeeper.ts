import type { Content } from "../../content.ts";
import { questState } from "../../quests.ts";
import { openShop } from "../shop.ts";

const SHOPKEEPER = 520, SHOP = 3, MET = "shopkeeper lumbridge met";

/**
 * The shopkeeper of the Lumbridge General Store (wiki "Shopkeeper (Lumbridge)" revision 37317159,
 * "Lumbridge General Store" revision 37337814; place from a recording, data/rs3/spawns/captures.json).
 * Our words. "Trade" is content/shop.ts's, as for everybody; the free samples are the shop's own container.
 * UNRESOLVED: the live talk also has a branch about the Battle of Lumbridge; that event is long past
 * and nothing here keeps its state, so it is left out rather than guessed at.
 */
export default function shopkeeper(game: Content) {
  game.examine("npc", SHOPKEEPER, "He has sold to half of Lumbridge and remembers what the other half still owes.");
  game.onTalk(SHOPKEEPER, async (player, keeper) => {
    if (player.counters.get(MET)) await keeper.say("Back again? The shelves have not moved, but you are welcome to check.", "happy");
    else {
      await keeper.say("Morning! Mind the step. If it is useful, ordinary and priced fairly, it is probably in here somewhere.", "happy");
      player.counters.set(MET, 1); // after the page that earns it: who walked off has not heard it
    }
    for (;;) {
      const answers = ["Can I see what you sell?", "What is this about free things?", "Is there any work in Lumbridge?", "Goodbye."];
      const answer = await player.choice(answers);
      await player.say(answers[answer]);
      if (answer === 0) return openShop(player, SHOP);
      else if (answer === 1) await keeper.say("A tinderbox, a hammer and a pair of bronze daggers, free to whoever needs a start. Take them from the shop window; every general store should do it, but we are the ones who do.", "happy");
      else if (answer === 2) {
        const cake = questState(player, "Cook's Assistant");
        if (cake === "new") await keeper.say("The Cook at the castle was in earlier, wringing his hands over the Duke's birthday. He could use a pair of hands that is not his.", "asking");
        else if (cake === "going") await keeper.say("Still running errands for the Cook? Then you have work enough. Mind you finish it before the Duke notices.", "laughing");
        else await keeper.say("Not much since you saved the Duke's birthday. Lumbridge is quiet, and quiet is good for trade.", "happy");
      } else return void await keeper.say("Come back when you need something. Everybody does, sooner or later.");
    }
  });
}
