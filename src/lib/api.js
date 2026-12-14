import { getSessionToken } from "./auth.js";

// Send a JSON request to the NestJS API and return its response data.
export async function apiRequest(path, { method = "GET", body } = {}) {
	const token = getSessionToken();
	let response;

	try {
		response = await fetch(`/api${path}`, {
			method,
			headers: {
				Accept: "application/json",
				...(body === undefined ? {} : { "Content-Type": "application/json" }),
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			...(body === undefined ? {} : { body: JSON.stringify(body) }),
		});
	} catch {
		throw new Error('The API is unavailable. Start it in another terminal with "npm run server".');
	}

	const responseText = await response.text();
	let result = null;
	if (responseText.trim()) {
		try {
			result = JSON.parse(responseText);
		} catch {
			throw new Error(`The API returned invalid JSON (HTTP ${response.status}).`);
		}
	}

	if (!response.ok) {
		const serverMessage = result?.message;
		const message = Array.isArray(serverMessage)
			? serverMessage.join("; ")
			: typeof serverMessage === "string"
				? serverMessage
				: `The request failed (HTTP ${response.status}).`;
		throw new Error(message);
	}
	if (result === null) {
		throw new Error("The API returned an empty response.");
	}

	return result;
}
