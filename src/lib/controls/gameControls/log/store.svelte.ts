import type { Conversation, Examination, LogEntry } from './types';

// Every entry written so far, oldest first, and what the bottom of the log offers to do next:
// a conversation or an object being examined, one at a time
class LogStore {
	entries = $state.raw<LogEntry[]>([]);
	conversation = $state.raw<Conversation | null>(null);
	examination = $state.raw<Examination | null>(null);

	add(entry: LogEntry) {
		this.entries = [...this.entries, entry];
	}

	startConversation(speakerId: string, npcId: string) {
		this.examination = null;
		this.conversation = { speakerId, npcId, asked: [] };
	}

	markAsked(topicId: string) {
		if (!this.conversation) return;
		this.conversation = { ...this.conversation, asked: [...this.conversation.asked, topicId] };
	}

	endConversation() {
		this.conversation = null;
	}

	// Takes the options away, e.g. when the character does something else or the turn ends
	clearFocus() {
		this.conversation = null;
		this.examination = null;
	}

	startExamination(characterId: string, kind: Examination['kind'], id: string) {
		this.conversation = null;
		this.examination = { characterId, kind, id };
	}
}

export const logStore = new LogStore();
