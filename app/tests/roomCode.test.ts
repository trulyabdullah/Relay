import { expect, test } from "vitest";
import { normalizeRoomCode } from "../shared/roomCode";

test.each([
	["abcd-efgh", "ABCDEFGH"],
	[" abcd efgh ", "ABCDEFGH"],
	["AB-CD-EF-GH", "ABCDEFGH"],
	["ABCDEFGH", "ABCDEFGH"],
	["\tabcd -\n efgh\r", "ABCDEFGH"],
	[" -- ", ""],
	["", ""],
])("normalizes %j to %j", (input, expected) => {
	expect(normalizeRoomCode(input)).toBe(expected);
});
