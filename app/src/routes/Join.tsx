import { useState } from "react";
import { normalizeRoomCode } from "../../shared/roomCode";

export default function Join() {
	const [rawRoomCode, setRawRoomCode] = useState("");
	const normalizedRoomCode = normalizeRoomCode(rawRoomCode);

	return (
		<main className="intro">
			<h1>Join workspace</h1>
			<label htmlFor="room-code">Room code</label>
			<input
				id="room-code"
				value={rawRoomCode}
				onChange={(event) => setRawRoomCode(event.target.value)}
			/>
			<output htmlFor="room-code" aria-label="Room code preview">
				{normalizedRoomCode || "Please enter a room code."}
			</output>
			<a href="/">Back to home</a>
		</main>
	);
}
