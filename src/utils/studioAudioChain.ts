/**
 * Routes vocal playback through a subtle broadcast studio mastering chain
 * (close-mic warmth + de-harshing EQ + gentle vocal compression) before
 * feeding the AnalyserNode and speakers so every voice sounds intimate,
 * warm, and naturally human instead of dry or tinny.
 */
export function connectStudioVoiceChain(
  ctx: AudioContext,
  source: MediaElementAudioSourceNode,
  analyser: AnalyserNode
): void {
  // Subtle close-mic chest warmth
  const lowWarmth = ctx.createBiquadFilter();
  lowWarmth.type = 'lowshelf';
  lowWarmth.frequency.value = 155;
  lowWarmth.gain.value = 2.2;

  // Gently tame metallic 3kHz harshness common in compressed voices
  const deHarsh = ctx.createBiquadFilter();
  deHarsh.type = 'peaking';
  deHarsh.frequency.value = 3150;
  deHarsh.Q.value = 1.35;
  deHarsh.gain.value = -2.0;

  // Soft silky human breath & studio air sheen
  const airSheen = ctx.createBiquadFilter();
  airSheen.type = 'highshelf';
  airSheen.frequency.value = 9200;
  airSheen.gain.value = 1.4;

  // Broadcast podcast leveling for effortless intimacy
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.knee.value = 12;
  compressor.ratio.value = 2.4;
  compressor.attack.value = 0.01;
  compressor.release.value = 0.16;

  source.connect(lowWarmth);
  lowWarmth.connect(deHarsh);
  deHarsh.connect(airSheen);
  airSheen.connect(compressor);
  compressor.connect(analyser);
  analyser.connect(ctx.destination);
}
