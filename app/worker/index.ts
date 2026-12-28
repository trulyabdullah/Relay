export { RelayRoom } from "./room";
import { PROTOCOL_VERSION } from "../shared/protocol";

export default {
	fetch(request: Request): Response {
		const url = new URL(request.url);
		const pathname = url.pathname;
		const method = request.method;

		if (pathname === "/api/health") {
			if (method === "GET") {
				return Response.json({
					ok: true,
					protocol: PROTOCOL_VERSION,
					status: 200,
					headers: {
						"Cache-Control": "no-store",
					},
				});
			} else
				return Response.json({
					error: "Method not allowed",
					status: 405,
					headers: {
						"Cache-Control": "no-store",
					},
					Allow: "GET",
				});
		} else
			return Response.json({
				error: "Not found",
				status: 404,
				headers: {
					"Cache-Control": "no-store",
				},
			});
	},
};
