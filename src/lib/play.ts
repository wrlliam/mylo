"use client";

let audio: AudioContext | undefined;

/** A short run of notes. Synthesised, so there are no sound files to load. */
export function chime(notes = [523, 659, 784]) {
  audio ??= new AudioContext();
  notes.forEach((frequency, i) => {
    const start = audio!.currentTime + i * 0.09;
    const tone = audio!.createOscillator();
    const volume = audio!.createGain();
    tone.type = "triangle";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.18, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
    tone.connect(volume).connect(audio!.destination);
    tone.start(start);
    tone.stop(start + 0.3);
  });
}

export function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}
