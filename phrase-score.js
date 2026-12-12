// Use the written scale degree as well as the semitone shift so, for example,
// an altered sixth is still written as an altered sixth in the new key.
window.renderPhraseScore = (() => {
  const { transposePitch, chooseOctave } = window.phraseMusic;
  const durations = { .25: "16", .5: "8", 1: "q", 2: "h", 4: "w" };
  const ink = "#211d19";

  return (container, phrase, [tonic, second, fifth, shift]) => {
    const { Accidental, Barline, Beam, Formatter, Fraction, Renderer, Stave, StaveNote, StaveTie, Tuplet, Voice } = window.Vex;
    const key = tonic.replace("♭", "b").replace("♯", "#");
    const octave = chooseOctave(phrase, tonic, shift);
    const chordLabels = { ii: second + "−7", V: fifth + "7", I: tonic + "△7" };
    const firstX = 10;
    const staffY = 24;
    const height = 153;
    let x = firstX;

    const measures = phrase.bars.map(({ chords, notes }, index) => {
      const stave = new Stave(x, staffY, 100, { fill_style: ink });
      if (index === 0) {
        stave.addClef("treble").addKeySignature(key).addTimeSignature("4/4");
      } else {
        stave.setBegBarType(Barline.type.NONE);
      }
      if (index === phrase.bars.length - 1) stave.setEndBarType(Barline.type.END);

      const scoreNotes = notes.map(({ pitch, beats }) => {
        const rest = pitch === "r";
        const note = new StaveNote({
          keys: [rest ? (beats === 4 ? "d/5" : "b/4") : transposePitch(pitch, tonic, shift, octave).key],
          duration: durations[beats] + (rest ? "r" : ""),
          auto_stem: true
        });
        if (rest && beats === 4) note.setCenterAlignment(true);
        return note.setStave(stave);
      });
      const tuplets = [];
      for (let i = 0; i < notes.length; i++) {
        if (!notes[i].triplet) continue;
        tuplets.push(new Tuplet(scoreNotes.slice(i, i + 3), { num_notes: 3, notes_occupied: 2 }));
        i += 2;
      }
      const voice = new Voice({ num_beats: 4, beat_value: 4 }).addTickables(scoreNotes);
      Accidental.applyAccidentals([voice], key);
      for (const [noteIndex, { pitch }] of notes.entries()) {
        if (pitch[1] !== "n") continue;
        const note = scoreNotes[noteIndex];
        const writtenKey = note.getKeys()[0];
        if (writtenKey[1] === "/" && !note.getModifiers().some((modifier) => modifier instanceof Accidental)) {
          note.addModifier(new Accidental("n"), 0);
        }
      }
      if (phrase.bars[index - 1]?.notes.at(-1).tie) {
        const modifiers = scoreNotes[0].getModifiers();
        const repeatedAccidental = modifiers.findIndex((modifier) => modifier instanceof Accidental);
        if (repeatedAccidental >= 0) modifiers.splice(repeatedAccidental, 1);
      }
      const formatter = new Formatter().joinVoices([voice]);
      const musicWidth = Math.max(82, Math.ceil(formatter.preCalculateMinTotalWidth([voice]) + notes.length * 6 + 25));
      const width = stave.getNoteStartX() - x + musicWidth;
      stave.setWidth(width);
      x += width;
      return { stave, voice, formatter, scoreNotes, chords, notes, tuplets };
    });

    container.replaceChildren();
    const renderer = new Renderer(container, Renderer.Backends.SVG);
    const width = Math.ceil(x + firstX);
    renderer.resize(width, height);
    const context = renderer.getContext().setFillStyle(ink).setStrokeStyle(ink);
    const svg = container.firstElementChild;
    container.style.removeProperty("width");
    svg.style.removeProperty("width");
    svg.style.removeProperty("height");
    if (width > 1000) svg.style.setProperty("--readable-score-width", Math.floor(width * .72) + "px");
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "乐句 " + phrase.id + "，" + tonic + " 大调，高音谱表");
    svg.dataset.measures = phrase.bars.length;

    const positioned = [];
    for (const { stave, voice, formatter, scoreNotes, chords, notes, tuplets } of measures) {
      stave.setContext(context).draw();
      const beamBeats = tuplets.length || notes.some(({ beats }) => beats === .25) ? 1 : 2;
      const beams = Beam.generateBeams(scoreNotes, { groups: [new Fraction(beamBeats, 4)], beam_rests: false });
      formatter.formatToStave([voice], stave);
      voice.draw(context, stave);
      beams.forEach((beam) => beam.setContext(context).draw());
      tuplets.forEach((tuplet) => tuplet.setContext(context).draw());

      context.setFont("Arial, sans-serif", 14, "bold");
      let pulses = 0;
      notes.forEach((note, index) => {
        const chord = chords[(pulses * chords.length) / 48];
        if (chord) context.fillText(chordLabels[chord], scoreNotes[index].getAbsoluteX() - 2, 20);
        positioned.push({ note, engraving: scoreNotes[index] });
        pulses += note.beats * (note.triplet ? 8 : 12);
      });
    }
    positioned.forEach(({ note, engraving }, index) => {
      if (note.tie) {
        new StaveTie({ first_note: engraving, last_note: positioned[index + 1].engraving }).setContext(context).draw();
      }
    });
  };
})();
