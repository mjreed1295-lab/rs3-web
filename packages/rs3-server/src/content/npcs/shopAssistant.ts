import type { Content } from "../../content.ts";
import { openShop } from "../shop.ts";

const ASSISTANT = 521, SHOP = 3, MET = "shop assistant lumbridge met";

/**
 * The shop assistant of the Lumbridge General Store (wiki "Shop assistant (Lumbridge)" revision 37317160,
 * "Lumbridge General Store" revision 37337814; place from a recording, data/rs3/spawns/captures.json).
 * Our words. "Trade" is content/shop.ts's, as for everybody.
 * UNRESOLVED: the live talk also has a branch about the Battle of Lumbridge; that event is long past
 * and nothing here keeps its state, so it is left out rather than guessed at.
 */
export default function shopAssistant(game: Content) {
  game.examine("npc", ASSISTANT, "She keeps the shelves straight and the shopkeeper honest, in that order.");
  game.onTalk(ASSISTANT, async (player, assistant) => {
    if (player.counters.get(MET)) await assistant.say("Hello again. Everything is where you left it, more or less.", "happy");
    else {
      await assistant.say("Hello! I help run the store. If you cannot find something, ask me before you ask him; I shelved it.", "happy");
      player.counters.set(MET, 1); // after the page that earns it: who walked off has not heard it
    }
    for (;;) {
      const answers = ["Can I see what you sell?", "What do people buy here?", "Where is everything in Lumbridge?", "Goodbye."];
      const answer = await player.choice(answers);
      await player.say(answers[answer]);
      if (answer === 0) return openShop(player, SHOP);
      else if (answer === 1) await assistant.say("Pots, jugs, a knife for the kitchen, that sort of thing. And the free samples go fast: a tinderbox, a hammer and bronze daggers for anyone starting out.", "asking");
      else if (answer === 2) {
        await assistant.say("The castle is north-west, Bob and his axes are just south of us, and the church is east across the square.");
        await assistant.say("Fred's sheep are over the river if you want wool, and the mill is north of his farm. Mind the goblins on the road.", "worried");
      } else return void await assistant.say("Mind how you go. The door sticks if you pull it too hard.", "happy");
    }
  });
}
