window.phraseMusic = (() => {
  const letters = "CDEFGAB";
  const semitones = [0, 2, 4, 5, 7, 9, 11];
  function transposePitch(pitch, tonic, shift, octaveOffset = 0) {
    const [, letter, accidental, octave] = /^([A-G])([#bn]?)([0-9])$/.exec(pitch);
    const degree = letters.indexOf(letter);
    const writtenShift = letters.indexOf(tonic[0]) - (shift < 0 ? 7 : 0);
    const writtenPitch = (Number(octave) + octaveOffset) * 7 + degree + writtenShift;
    const targetOctave = Math.floor(writtenPitch / 7);
    const targetDegree = writtenPitch % 7;
    const alteration = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
    const chromaticPitch = (Number(octave) + octaveOffset) * 12 + semitones[degree] + alteration + shift;
    const difference = chromaticPitch - (targetOctave * 12 + semitones[targetDegree]);
    const sign = difference < 0 ? "b".repeat(-difference) : "#".repeat(difference);
    return { key: letters[targetDegree].toLowerCase() + sign + "/" + targetOctave, writtenPitch, midi: chromaticPitch + 12 };
  }

  function chooseOctave(phrase, tonic, shift) {
    if (shift === 0) return 0;
    const pitches = phrase.bars.flatMap(({ notes }) => notes
      .filter(({ pitch }) => pitch !== "r")
      .map(({ pitch }) => transposePitch(pitch, tonic, shift))
    );
    // Prefer the alto's written Bb3–F#6 range, then minimize ledger lines.
    const cost = (offset) => pitches.reduce((total, { midi, writtenPitch }) => {
      const transposedMidi = midi + offset * 12;
      const outsideAlto = Math.max(58 - transposedMidi, transposedMidi - 90, 0);
      const line = writtenPitch + offset * 7;
      return total + outsideAlto ** 2 * 1000 + Math.max(28 - line, line - 40, 0) ** 2;
    }, 0);
    return [0, 1, -1].reduce((best, offset) => cost(offset) < cost(best) ? offset : best);
  }

  function altoSequence(phrase, [tonic, , , shift], swing) {
    const octave = chooseOctave(phrase, tonic, shift);
    const notes = phrase.bars.flatMap(({ notes }) => notes);
    let position = 0;
    const events = notes.map(({ pitch, beats, triplet, tie }) => {
      const length = beats * (triplet ? 8 : 12);
      const midi = pitch === "r" ? null : transposePitch(pitch, tonic, shift, octave).midi - 9;
      const event = { midi, position, length, tie };
      position += length;
      return event;
    });

    if (swing) {
      for (const [index, event] of events.entries()) {
        const next = events[index + 1];
        if (event.position % 12 || event.length !== 6 || next?.length !== 6) continue;
        event.length = 8;
        next.position += 2;
        next.length = 4;
      }
    }

    const melody = [];
    for (const event of events) {
      if (event.midi === null) continue;
      const previous = melody.at(-1);
      if (previous?.tie && previous.midi === event.midi) {
        previous.length += event.length;
        previous.tie = event.tie;
      } else {
        melody.push(event);
      }
    }
    return melody.map(({ midi, position, length }) => ({ midi, beat: position / 12, length: length / 12 }));
  }

  return { transposePitch, chooseOctave, altoSequence };
})();
