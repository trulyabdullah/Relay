const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeRoomCode(rawRoomCode: string): string {
	const codeParts = rawRoomCode.split(/[\s-]+/);
	return codeParts.join("").toUpperCase();
}

export function generateRoomCode(): string {
	const randomBytes = crypto.getRandomValues(new Uint8Array(8));
	let code = "";
	for (const byte of randomBytes) {
		code += ROOM_ALPHABET[byte % ROOM_ALPHABET.length];
	}
	return code;
}
