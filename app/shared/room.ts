export type CreateRoomInput = {
	hostName: string;
	width: number;
	height: number;
};

export type RoomState = {
	schemaVersion: 1;
	code: string;
	hostId: string;
	hostName: string;
	width: number;
	height: number;
	createdAt: number;
	expiresAt: number;
	locked: boolean;
};

export type CreateRoomResponse = {
	code: string;
	hostId: string;
	resumeToken: string;
	expiresAt: number;
};
