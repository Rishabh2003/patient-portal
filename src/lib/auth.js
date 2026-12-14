// These keys name the two login details saved in this browser tab.
const SESSION_USER_KEY = "carepoint-session-user";
const SESSION_TOKEN_KEY = "carepoint-session-token";

// Save the account details and API token after a successful login or registration.
export function saveSessionUser(user, token) {
	sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
	sessionStorage.setItem(SESSION_TOKEN_KEY, token);
}

// Return the token only if it looks like the API's expected 64-character value.
export function getSessionToken() {
	const token = sessionStorage.getItem(SESSION_TOKEN_KEY);
	return token && /^[a-f0-9]{64}$/i.test(token) ? token : null;
}

// Read the signed-in account and discard it if the saved text is damaged.
export function getSessionUser() {
	const storedUser = sessionStorage.getItem(SESSION_USER_KEY);
	if (!storedUser) {
		return null;
	}

	try {
		const user = JSON.parse(storedUser);
		// Accept only accounts with an id and one of the two supported roles.
		if (
			!user ||
			typeof user.id !== "string" ||
			!["PATIENT", "DOCTOR"].includes(user.role)
		) {
			sessionStorage.removeItem(SESSION_USER_KEY);
			return null;
		}
		return user;
	} catch {
		// Invalid JSON cannot describe a real signed-in account.
		sessionStorage.removeItem(SESSION_USER_KEY);
		return null;
	}
}

// Remove both saved login details when the user signs out.
export function clearSessionUser() {
	sessionStorage.removeItem(SESSION_USER_KEY);
	sessionStorage.removeItem(SESSION_TOKEN_KEY);
}
