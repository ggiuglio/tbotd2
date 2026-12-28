import type { Character } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';

// A line of a dialogue being shown: who says it, as they were when it started, and what
export type SpokenLine = { speaker: Character; text: string };

// The dialogue under way, if any: bits of talk the level has its characters say to each other, see the dialogue
// effect of LevelEvent. It is shown over the game one line at a time, as a balloon coming out of the speaker in the list of characters, and nothing else is done until it is over;
// each line goes to the log as it comes up. It has nothing to do with talking to an NPC, see logStore.conversation
class DialogueStore {
	private lines = $state.raw<SpokenLine[]>([]);
	private index = $state(0);
	// What waits for the dialogue to be over, e.g. leaving the level
	private waiting: (() => void)[] = [];

	// The line being said, undefined when no dialogue is under way
	get current(): SpokenLine | undefined {
		return this.lines[this.index];
	}

	// The ids of everyone who speaks in the dialogue under way, in the order they first do
	get speakers(): string[] {
		return [...new Set(this.lines.map((line) => line.speaker.id))];
	}

	get last(): boolean {
		return this.index >= this.lines.length - 1;
	}

	// Starts a dialogue, or adds to the one under way
	start(lines: SpokenLine[]) {
		if (lines.length === 0) return;
		const idle = !this.current;
		this.lines = idle ? lines : [...this.lines, ...lines];
		if (idle) {
			this.index = 0;
			this.say();
		}
	}

	// On to the next line; after the last the dialogue is over, and what waited for it is done
	next() {
		if (!this.current) return;
		this.index += 1;
		if (this.current) this.say();
		else this.finish();
	}

	// Does it once the dialogue is over: straight away when none is under way
	afterwards(action: () => void) {
		if (this.current) this.waiting.push(action);
		else action();
	}

	// Drops the dialogue under way with what waited for it, e.g. when another game is loaded
	clear() {
		this.lines = [];
		this.index = 0;
		this.waiting = [];
	}

	private say() {
		const line = this.current;
		if (line) log({ type: 'said', actor: line.speaker, text: line.text });
	}

	private finish() {
		const waiting = this.waiting;
		this.clear();
		for (const action of waiting) action();
	}
}

export const dialogueStore = new DialogueStore();
