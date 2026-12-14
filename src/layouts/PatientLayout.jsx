import PortalLayout from "./PortalLayout.jsx";

// These links appear on every page in the patient portal.
const links = [
	{ to: "/dashboard", label: "Dashboard", activePaths: ["/dashboard"] },
	{ to: "/appointments", label: "Appointments", activePaths: ["/appointments"] },
	{ to: "/doctors", label: "Doctors", activePaths: ["/doctors"] },
	{ to: "/profile", label: "Profile", activePaths: ["/profile"] },
];

// Adds patient navigation around whichever patient page is currently open.
export default function PatientLayout({ title, description, children }) {
	return (
		<PortalLayout
			eyebrow="CarePoint Patient Portal"
			title={title}
			description={description}
			links={links}
		>
			{children}
		</PortalLayout>
	);
}
