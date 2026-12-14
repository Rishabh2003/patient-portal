import { Link, useLocation } from "react-router-dom";
import LogoutLink from "../components/LogoutLink.jsx";
import { getSessionUser } from "../lib/auth.js";
import "../pages/Portal.css";

// Provides the common page header, navigation, logout link, and page content.
export default function PortalLayout({ eyebrow, title, description, links, children }) {
	const { pathname, state } = useLocation();
	// Prefer the saved signed-in user, and use route state as a fallback.
	const user = getSessionUser() || state?.user;
	// Some page titles change to welcome the signed-in person by name.
	const pageTitle = typeof title === "function" ? title(user) : title;

	return (
		<main className="portal-page">
			<header className="portal-header">
				<p className="portal-eyebrow">{eyebrow}</p>
				<h1>{pageTitle}</h1>
				<p>{description}</p>
			</header>

			<nav className="portal-nav" aria-label={eyebrow}>
				{links.map((link) => {
					// A link stays selected on its detail pages too, such as /doctors/5.
					const isActive = link.activePaths.some((path) => (
						pathname === path || pathname.startsWith(`${path}/`)
					));

					// Keep the signed-in user in navigation state for protected routes.
					return (
						<Link
							key={link.to}
							to={link.to}
							state={state}
							aria-current={isActive ? "page" : undefined}
						>
							{link.label}
						</Link>
					);
				})}
				<LogoutLink />
			</nav>

			{children}
		</main>
	);
}
