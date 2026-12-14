import PortalLayout from "./PortalLayout.jsx";

// These links appear on every page in the doctor portal.
const links = [
	{ to: "/doctor-dashboard", label: "Patients", activePaths: ["/doctor-dashboard", "/patients"] },
	{ to: "/assigned-patients", label: "Assigned patients", activePaths: ["/assigned-patients"] },
	{ to: "/doctor-profile", label: "Profile", activePaths: ["/doctor-profile"] },
];

// Adds doctor navigation around whichever doctor page is currently open.
export default function DoctorLayout({ title, description, children }) {
	return (
		<PortalLayout
			eyebrow="CarePoint Doctor Portal"
			title={title}
			description={description}
			links={links}
		>
			{children}
		</PortalLayout>
	);
}
