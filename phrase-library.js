// Transcribed in C from the supplied “Starting on Root” images.
// Notes are eighths unless followed by a duration in quarter-note beats.
// A t groups three consecutive written notes into a triplet.
// A tilde ties a note to the next one; r is a rest.
// An n after the note letter requests a printed natural sign.
window.phraseLibrary = (() => {
  const bar = (chords, notes) => ({
    chords,
    notes: notes.split(" ").map((token) => {
      const [pitch, duration = ".5"] = token.replace("~", "").split(":");
      const triplet = duration.endsWith("t");
      return { pitch, beats: Number(triplet ? duration.slice(0, -1) : duration), triplet, tie: token.includes("~") };
    })
  });
  const stepwise = bar(["ii"], "D4 E4 F4 G4 A4 F4 E4 D4");
  const arpeggio = bar(["ii"], "D4 F4 A4 C5 E5 D5 C5 A4");
  const rising = bar(["ii"], "D4 E4 F4 G4 A4 C5 A4 A#4");
  const rest = bar([], "r:4");
  const resolve = (pitch) => bar(["I"], `${pitch}:4`);

  return [
    { id: "1", bars: [stepwise, bar(["V"], "G4 Gb4 F4 E4 D4 C4 B3 D4"), resolve("C4"), rest] },
    { id: "1a", bars: [stepwise, bar(["V"], "G4 Gb4 F4 E4 D4 E4 F4 G4"), resolve("E4"), rest] },
    { id: "1b", bars: [stepwise, bar(["V"], "Ab4 Bb4 Cb5 Db5 Eb5 Cb5 Bb4 Ab4"), resolve("G4"), rest] },
    { id: "1c", bars: [stepwise, bar(["V"], "F4 G4 Ab4 Bb4 C5 Ab4 G4 F4"), resolve("E4"), rest] },
    {
      id: "2",
      bars: [
        rising, bar(["V"], "B4 Bb4 A4 Ab4 G4 F4 D4 D#4"),
        bar(["I"], "E4 G4 B4 D5 C5 G4 A4 B4~"), bar([], "B4:4")
      ]
    },
    {
      id: "2a",
      bars: [bar(["ii"], "D4 E4 F4 G4 A4 C5 B4 A4"), bar(["V"], "G4 F#4 F4 A4 E4 D4 r:1")]
    },
    {
      id: "3",
      bars: [
        bar(["ii", "V"], "D4 F4 A4 C5 E5 D5 C5 A4"),
        bar(["I"], "B4:1 D5 G4 r:2")
      ]
    },
    {
      id: "3a",
      bars: [arpeggio, bar(["V"], "B4 D5 A4 Ab4 G4 F4 D4 D#4"), resolve("E4"), rest]
    },
    {
      id: "3b",
      bars: [
        bar(["ii"], "D4 F4 A4 C5 E5 D5 C5 A#4"), bar(["V"], "B4 C5 C#5 D5 Eb5 B4 Bb4 Ab4"),
        resolve("G4"), rest
      ]
    },
    {
      id: "4",
      bars: [bar(["ii", "V"], "D4 F4 A4 C5 B4 D5 F5 A5"), bar(["I"], "G5 E5 C5 A4 G4:2")]
    },
    {
      id: "4a",
      bars: [
        bar(["ii"], "D4 F4 A4 C5 E5 D5 C5 A#4"), bar(["V"], "B4 D5 F5 A5 G5 F5 D5 D#5"),
        bar(["I"], "E5 G5 B5 D6 C6 B5 A5 Ab5"), bar([], "G5:4")
      ]
    },
    {
      id: "4b",
      bars: [
        bar(["ii"], "D4 F4 A4:.5t C5:.5t E5:.5t D5 C5 A4 A#4"),
        bar(["V"], "B4 C5 C#5 D5 B4 G4 F4 D#4"),
        bar(["I"], "E4 G4 B4 D5~ D5:1 C#5 B4"), bar([], "C5 A4 r:1 r:2")
      ]
    },
    {
      id: "5",
      bars: [
        bar(["ii"], "D5:.25 C5:.25 B4:.25 C5:.25 F5:.25 E5:.25 D#5:.25 E5:.25 A5:.25 G5:.25 F#5:.25 G5:.25 D6:.25 C6:.25 B5:.25 C6:.25"),
        bar(["V"], "E6 C6:.25t A5:.25t F5:.25t E5:.25 D5:.25 C5:.25 A4:.25 B4:.25 C5:.25 D5:.25 E5:.25 B4 G4:.25 A4:.25~"),
        bar(["I"], "A4:1 r:1 r:2"), rest
      ]
    },
    {
      id: "6",
      bars: [
        bar(["ii"], "D4 F4 E4 D4 G4 E4 F4:.5t A4:.5t C5:.5t"),
        bar(["V"], "E5 G5 F5 E5 Eb5 B4 Bb4 Ab4"), resolve("G4"), rest
      ]
    },
    {
      id: "6a",
      bars: [
        bar(["ii"], "D4 F4 E4 D4 G4 Gb4 F4 G4"),
        bar(["V"], "Ab4 Bb4 Ab4 G4 F4 G4 F4 D#4"),
        bar(["I"], "E4:.5t F4:.5t E4:.5t D4 C4 Bn3 D4 E4 F#4~"), bar([], "F#4:1 r:1 r:2")
      ]
    },
    {
      id: "6b",
      bars: [
        bar(["ii"], "D4 F4 E4 D4 G4 F4 Bb4 Ab4"),
        bar(["V"], "Db5 B4 Bb4 Ab4 G4:.25 Ab4:.25 G4:.25 F4:.25 D4 D#4"), resolve("E4"), rest
      ]
    }
  ];
})();
