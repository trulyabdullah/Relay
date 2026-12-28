export function normalizeRoomCode(rawRoomCode: string): string {
	const codeParts = rawRoomCode.split(/[\s-]+/);
	return codeParts.join("").toUpperCase();
}
