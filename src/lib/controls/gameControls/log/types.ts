export type LogEntry = {
	character: string;
	action: string;
};

// The conversation under way, shown at the bottom of the log with what the speaker can say next
export type Conversation = {
	speakerId: string;
	npcId: string;
	// Topics already asked about, not offered again
	asked: string[];
};

// The object, door, body or sleeping character last looked at, shown at the bottom of the log with what the character can do with it
export type Examination = {
	characterId: string;
	kind: 'object' | 'door' | 'body' | 'sleeper';
	id: string;
};
