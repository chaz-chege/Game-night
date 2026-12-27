// Extra prompts for the occasion the host picked. Games mix a few of these in with their usual ones.
export const THEMED = {
  xmas: {
    mlt: ["shake every present before opening it", "fall asleep straight after Christmas lunch", "wrap a gift ten minutes before giving it", "sing carols far too loudly",
      "wear the Santa hat until January", "open somebody else's gift by accident", "be on the naughty list and proud of it"],
    pick: [["Christmas Eve", "Christmas Day"], ["Give presents", "Get presents"], ["Ride with Santa", "Ride a reindeer"], ["Matching family outfits", "Matching family dance"], ["Tinsel everywhere", "Lights everywhere"]],
    wwi: ["The worst present to find under the tree", "What Santa mutters coming down the chimney", "A new name for a tenth reindeer", "What I really want this Christmas"],
    act: ["Wrapping a huge present", "Santa stuck in a chimney", "A reindeer landing on a roof", "Putting the star on the tree", "Opening a gift you do not like", "Untangling the lights", "Building a snowman", "An elf making toys"],
  },
  ny: {
    mlt: ["break their resolution by breakfast", "miss midnight because they fell asleep", "cry at the countdown", "still write the old year in March", "start the group hug"],
    pick: [["Stay up all night", "Wake up fresh"], ["Fireworks", "A big bonfire"], ["Repeat last year", "Skip to next year"], ["Loud countdown", "Quiet wish"]],
    wwi: ["A resolution nobody will keep", "This year in three words", "A headline from next year", "Something I will finally do"],
    act: ["Counting down to midnight", "Lighting a firework and running", "Making a resolution", "Falling asleep before midnight", "A giant group hug"],
  },
  bday: {
    mlt: ["blow out someone else's candles", "forget the present at home", "take the biggest slice of cake", "cry when everyone sings", "start the dance floor"],
    pick: [["Surprise party", "Planned party"], ["The first slice", "The last slice"], ["Cake", "Dancing"], ["Be five again", "Be ninety for a day"]],
    wwi: ["The best age to be, and why", "The worst birthday present ever", "What the cake is thinking", "My birthday superpower"],
    act: ["Blowing out candles", "A surprise party going wrong", "Popping a balloon", "Carrying a very tall cake", "Dancing with a toddler"],
  },
};
export const themed = (theme, k) => THEMED[theme]?.[k] || [];
