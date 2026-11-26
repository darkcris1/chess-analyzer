// Move sounds synthesized with Web Audio: no audio files to load or license.
import type { Move } from 'chess.js';
import { storageGet, storageSet } from './cache.ts';
import { SOUND, STORAGE_KEY, type Sound } from './const.ts';

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let muted = storageGet(STORAGE_KEY.MUTED) === '1';

export function isMuted(): boolean {
	return muted;
}

export function setMuted(value: boolean) {
	muted = value;
	storageSet(STORAGE_KEY.MUTED, value ? '1' : '0');
}

function audio(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
	if (!Ctor) return null;
	ctx ??= new Ctor();
	// iOS Safari starts suspended until a user gesture; moves are triggered by taps/keys.
	if (ctx.state === 'suspended') ctx.resume().catch(() => {});
	if (!noise) {
		noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
		const data = noise.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
	}
	return ctx;
}

/** Short filtered noise burst: the "tick" of wood on wood. */
function click(a: AudioContext, t: number, freq: number, gain: number, decay: number) {
	const src = a.createBufferSource();
	src.buffer = noise;
	const filter = a.createBiquadFilter();
	filter.type = 'bandpass';
	filter.frequency.value = freq;
	filter.Q.value = 1.2;
	const g = a.createGain();
	g.gain.setValueAtTime(gain, t);
	g.gain.exponentialRampToValueAtTime(0.001, t + decay);
	src.connect(filter).connect(g).connect(a.destination);
	src.start(t);
	src.stop(t + decay + 0.02);
}

/** Low body of the piece landing. */
function thump(a: AudioContext, t: number, freq: number, gain: number, decay: number) {
	const osc = a.createOscillator();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(freq, t);
	osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + decay);
	const g = a.createGain();
	g.gain.setValueAtTime(gain, t);
	g.gain.exponentialRampToValueAtTime(0.001, t + decay);
	osc.connect(g).connect(a.destination);
	osc.start(t);
	osc.stop(t + decay + 0.02);
}

function tone(a: AudioContext, t: number, freq: number, gain: number, dur: number) {
	const osc = a.createOscillator();
	osc.type = 'triangle';
	osc.frequency.value = freq;
	const g = a.createGain();
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
	g.gain.exponentialRampToValueAtTime(0.001, t + dur);
	osc.connect(g).connect(a.destination);
	osc.start(t);
	osc.stop(t + dur + 0.02);
}

function piece(a: AudioContext, t: number) {
	thump(a, t, 160, 0.45, 0.06);
	click(a, t, 2200, 0.5, 0.035);
}

const PLAY: Record<Sound, (a: AudioContext, t: number) => void> = {
	[SOUND.MOVE]: piece,
	[SOUND.CAPTURE]: (a, t) => {
		thump(a, t, 120, 0.7, 0.09);
		click(a, t, 1500, 0.75, 0.05);
		click(a, t + 0.035, 2600, 0.35, 0.03);
	},
	[SOUND.CASTLE]: (a, t) => {
		piece(a, t);
		piece(a, t + 0.09);
	},
	[SOUND.CHECK]: (a, t) => {
		piece(a, t);
		tone(a, t + 0.04, 880, 0.12, 0.12);
	},
	[SOUND.PROMOTE]: (a, t) => {
		piece(a, t);
		tone(a, t + 0.04, 660, 0.1, 0.08);
		tone(a, t + 0.11, 990, 0.1, 0.12);
	}
};

export function soundFor(m: Move): Sound {
	if (m.san.includes('+') || m.san.includes('#')) return SOUND.CHECK;
	if (m.isKingsideCastle() || m.isQueensideCastle()) return SOUND.CASTLE;
	if (m.isPromotion()) return SOUND.PROMOTE;
	if (m.isCapture()) return SOUND.CAPTURE;
	return SOUND.MOVE;
}

export function playMoveSound(m: Move) {
	if (muted) return;
	const a = audio();
	if (!a) return;
	try {
		PLAY[soundFor(m)](a, a.currentTime + 0.005);
	} catch {
		// Audio is a nicety; never break the board over it.
	}
}
