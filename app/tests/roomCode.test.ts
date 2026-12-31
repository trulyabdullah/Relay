import { expect, test, vi } from "vitest";
import { generateRoomCode, normalizeRoomCode } from "../shared/roomCode";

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

test("generates eight readable characters from eight random bytes", () => {
	const getRandomValues = vi.spyOn(crypto, "getRandomValues");
	try {
		getRandomValues.mockImplementationOnce((bytes) => {
			if (!(bytes instanceof Uint8Array)) throw new Error("Expected bytes");
			expect(bytes.length).toBe(8);
			bytes.set([0, 7, 8, 23, 24, 31, 32, 255]);
			return bytes;
		});
		expect(generateRoomCode()).toBe("AHJZ29A9");
		expect(getRandomValues).toHaveBeenCalledOnce();
	} finally {
		getRandomValues.mockRestore();
	}
});

test("a generated code survives formatting and normalization", () => {
	const code = generateRoomCode();
	expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
	expect(normalizeRoomCode(code.slice(0, 4) + "-" + code.slice(4))).toBe(code);
});
