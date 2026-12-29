import { PROTOCOL_VERSION } from "../shared/protocol";
export { RelayRoom } from "./room";

const apiHeaders = { "Cache-Control": "no-store" };

export default {
	fetch(request: Request): Response {
		const pathname = new URL(request.url).pathname;

		if (pathname !== "/api/health") {
			return Response.json(
				{ error: "Not found" },
				{ status: 404, headers: apiHeaders },
			);
		}

		if (request.method !== "GET") {
			return Response.json(
				{ error: "Method not allowed" },
				{ status: 405, headers: { ...apiHeaders, Allow: "GET" } },
			);
		}

		return Response.json(
			{ ok: true, protocol: PROTOCOL_VERSION },
			{ status: 200, headers: apiHeaders },
		);
	},
};
