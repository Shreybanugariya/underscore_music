"use strict";
/* Underscore: the teacher. One tune, thirty instruments, one decision at a time. Data only; app.js runs it. */
TUNES.push({ name: "Morning path", meter: 4, ...parseTune("0:2 1:2 2:4 | 4:3 2:1 1:4 | 0:2 2:2 5:4 | 4:2 2:2 0:4") });
{
  /* role for the whole cue, strength per chapter, and chapters where the job differs */
  const q = (role, lv, other = {}, vol = 1) => ({ role, vol, lv: [...lv].map(Number), rl: [...lv].map((_, i) => other[i] || null) });
  const job = (c, id, ch, role) => { const P = c.parts[id]; if (!P) return; P.rl = P.rl || c.chapters.map(() => null); P.rl[ch] = role === P.role ? null : role; if (!P.lv[ch]) P.lv[ch] = 2; };
  RECIPES.push({
    id: "teach", teach: true, film: "dawn", title: "Your first cue", tag: "One tune, taught from the first note to the full orchestra.", like: "",
    bpm: 84, meter: 4, key: 0, room: .5, tunes: [8, 3],
    chapters: [["Before sunrise","calm",0,0],["First steps","longing",0,0],["Someone sings","hope",0,0],["The path climbs","courage",0,0],["Hold your breath","longing",0,0],["The summit","triumph",0,0],["The view","triumph",0,2],["Home","calm",0,0]],
    arc: [.1,.25,.4,.6,.15,1,.92,.25],
    parts: {
      piano: q("sing","21120222",{ 1: "ripple", 2: "ripple", 3: "ripple", 5: "hold", 6: "hold" }), cellos: q("hold","01121331",{ 3: "pulse", 5: "pulse" }), basses: q("hold","01120331"),
      violins: q("hold","00110331",{ 5: "sing", 6: "sing" }), soprano: q("sing","00300021",{ 6: "echo", 7: "echo" }),
      violas: q("hold","01121321",{ 3: "pulse", 5: "pulse" }), clarinet: q("hold","01110211"), bassclarinet: q("hold","01011100"), pad: q("hold","11111221"),
      oboe: q("sing","02000110"), flute: q("echo","00110221"), soloviolin: q("echo","01000002"), solocello: q("sing","00102000",{ 2: "echo" }), glock: q("echo","00101220"),
      marimba: q("pulse","00020210"), bassoon: q("pulse","00020220"), harp: q("ripple","00111221"), steel: q("hold","00111221"),
      horns: q("sing","00020330"), trombones: q("hold","00010330"), tuba: q("hold","00010320"), trumpets: q("hit","00000330"),
      timpani: q("hold","00012320",{ 5: "hit", 6: "hit" }), bassdrum: q("hit","00010330"), snare: q("pulse","00010230"), cymbals: q("hit","00002320",{ 4: "hold" }), drums: q("pulse","00010230"),
      synthbass: q("pulse","00010230",{}, .85), ebass: q("pulse","00010220"), choir: q("hold","00001231")
    },
    steps: [
      { t: "Meet the tune", add: [], ch: 0, hear: true, why: "Every cue grows from one small idea. This one climbs a little, reaches higher, then comes home. That is all. Everything you add from here exists to serve these few notes, so listen until you could hum it." },
      { t: "Piano: when a scene is small", add: ["piano"], ch: 0, before: "The scene opens before sunrise. One person, no movement.", why: "Give the piano the tune when a moment is private. One hand and lots of space sounds like somebody thinking. It is also the easiest way to introduce a tune, because nothing competes with it." },
      { t: "Cellos and basses: the floor", add: ["cellos","basses"], ch: 1, before: "The tune is floating. It needs ground.", why: "Low strings as Carpet hold long notes underneath. Nobody notices them, but press Without them and the scene goes thin. Add the floor first and the decoration later." },
      { t: "Violins: Singer or Carpet?", add: ["soprano","violins"], ch: 2, before: "This is the question that matters most. A voice is about to enter, and violins could do two very different jobs.", why: "A soprano now has the tune, and violins are on stage with her.",
        ask: { q: "She is singing. What should the violins do here?", opts: [
          { l: "Singer: play the tune with her", say: "Listen: two leads fight for the same place and her voice gets buried. Doubling is for power. This moment is intimate.", run: c => job(c, "violins", 2, "sing") },
          { l: "Carpet: soft long notes under her", good: 1, say: "Right. When a voice leads, violins become the Carpet. She stays in front and they add the warmth.", run: c => job(c, "violins", 2, "hold") } ] } },
      { t: "The same violins at the summit", add: [], ch: 5, why: "Jump ahead to the biggest moment. There is no solo voice here to protect.",
        ask: { q: "The hero reaches the top. Which job now?", opts: [
          { l: "Carpet again", say: "Warm, but listen for the tune: nobody is leading. A peak needs someone to shout it.", run: c => job(c, "violins", 5, "hold") },
          { l: "Singer: high and full power", good: 1, say: "Yes. High violins singing the tune is the classic lift. Same section, same notes, new job. That is why it feels earned.", run: c => job(c, "violins", 5, "sing") } ] } },
      { t: "Fill the warm middle", add: ["violas","clarinet","bassclarinet","pad"], ch: 1, before: "There is a hole between the low strings and the tune.", why: "Violas, clarinets and a soft synth pad are quiet Carpets. Use them when a scene feels cold or empty. If you cannot tell they are playing, they are doing it right." },
      { t: "Let someone answer", add: ["oboe","flute","soloviolin","solocello","glock"], ch: 2, before: "When a singer takes a breath, the space is an opportunity.", why: "Flutes, solo strings and glockenspiel take the Answer job: a short reply in the gaps. The oboe does something else. It sings the tune one chapter earlier, so the voice feels like a reply to it. Use Answers when one melody alone feels lonely in the wrong way." },
      { t: "Start moving", add: ["marimba","bassoon"], ch: 3, before: "The path gets steeper. Long notes will not do any more.", why: "Marimba and bassoon are the Engine: short repeating notes. The cellos and violas also switch from Carpet to Engine in this chapter. Change to an Engine when somebody on screen starts moving, deciding or running out of time.",
        ask: { q: "The piano is here too. What should it do while everyone climbs?", opts: [
          { l: "Singer: bring back the opening", say: "It pulls us back to the quiet start and slows the climb. Save that for the ending, when we do want to go back.", run: c => job(c, "piano", 3, "sing") },
          { l: "Ripple: run up and down the chord", good: 1, say: "Good. A piano as Ripple adds movement without asking for attention.", run: c => job(c, "piano", 3, "ripple") } ] } },
      { t: "Add colour", add: ["harp","steel"], ch: 2, before: "The notes are all there. Now for the light.", why: "Harp ripples say magic, water or memory. Pedal steel guitars slide and shimmer like a wide horizon. Colour goes in last and quietly. If you notice it before the tune, turn it down." },
      { t: "Brass: strength and arrival", add: ["horns","trombones","tuba","trumpets"], ch: 5, before: "Brass is your biggest promise. Spend it once.", why: "French horns sing with the violins, because at the peak doubling the tune is exactly what you want. Trombones and tuba are a heavy Carpet.",
        ask: { q: "And the trumpets?", opts: [
          { l: "Carpet: hold loud chords", say: "Loud all the time quickly becomes tiring, and it covers the tune.", run: c => job(c, "trumpets", 5, "hold") },
          { l: "Punch: only the big beats", good: 1, say: "Exactly. Short trumpet accents hit like camera flashes, and the tune gets the space between them.", run: c => job(c, "trumpets", 5, "hit") } ] } },
      { t: "Drums: size and time", add: ["timpani","bassdrum","snare","cymbals","drums"], ch: 5, before: "Drums do not carry feeling. They tell us how big it is.", why: "Timpani roll into a new chapter, then strike when it lands. Bass drum gives weight, snare gives discipline, the drum orchestra gives sheer force, and cymbals mark the arrival. Leave them out of tender chapters completely." },
      { t: "A modern low end", add: ["synthbass","ebass"], ch: 6, before: "Film speakers can go lower than an orchestra can.", why: "Synth and electric bass sit under the contrabasses and make the end feel like today. Use them for scale and speed, and skip them for a period film or a quiet goodbye." },
      { t: "Voices, and yours", add: ["choir"], ch: 6, before: "Voices are the strongest colour you have, because we are built to notice them.", why: "One voice is for one person: grief, memory, tenderness. A choir is for something bigger than any person, so it waits until the summit. Your own lead vocal belongs where the arrangement is thin. The chapter Someone sings is ready for you: the violins are already Carpet. The rule is simple: when words arrive, every other Singer becomes a Carpet.", go: true },
      { t: "The power of almost nothing", add: [], ch: 4, span: 2, why: "Look at the chapter just before the summit, Hold your breath. This is the last decision, and the one beginners miss.",
        ask: { q: "One chapter to go before the peak. What do you do?", opts: [
          { l: "Get louder, keep building", say: "Listen into the summit: it hardly feels like an arrival, because we were already there.", run: c => ["violins","horns","trombones","bassdrum","drums","choir","basses","cellos","violas"].forEach(id => { if (c.parts[id]) c.parts[id].lv[4] = 3; }) },
          { l: "Take almost everything away", good: 1, say: "Yes. A solo cello, a held breath, a cymbal swelling, and then the summit feels twice as big. Silence is an instrument.", run: c => ["violins","horns","trombones","bassdrum","drums","choir","basses","cellos","violas"].forEach(id => { if (c.parts[id]) c.parts[id].lv[4] = recipeOf("teach").parts[id].lv[4]; }) } ] } }
    ]
  });
}
const recipeOf = id => RECIPES.find(r => r.id === id);
const CHEAT = [
  ["sing", "One at a time in quiet scenes. Double it only at a peak.", "Piano or solo cello to open, soprano or oboe for the heart, violins and horns for the summit"],
  ["hold", "Whenever someone else is singing, above all under a voice.", "Cellos, violas, violins, clarinets, choir, pad"],
  ["echo", "In the gaps, when the melody feels alone.", "Flutes, solo violin, glockenspiel"],
  ["pulse", "When people move, decide or run.", "Violas, cellos, marimba, bassoon, drums"],
  ["ripple", "For water, magic, memory, or motion without weight.", "Harp, piano"],
  ["hit", "Only on arrivals. Its power is in how rarely it comes.", "Trumpets, trombones, timpani, cymbals"]
];
