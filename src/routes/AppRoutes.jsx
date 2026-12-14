import { Navigate, Route, Routes } from "react-router-dom";
import RequireAuth from "../components/RequireAuth.jsx";
import DoctorLayout from "../layouts/DoctorLayout.jsx";
import PatientLayout from "../layouts/PatientLayout.jsx";
import Appointments from "../pages/Appointments.jsx";
import AssignedPatients from "../pages/AssignedPatients.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import DoctorDashboard from "../pages/DoctorDashboard.jsx";
import DoctorDetails from "../pages/DoctorDetails.jsx";
import DoctorProfile from "../pages/DoctorProfile.jsx";
import Doctors from "../pages/Doctors.jsx";
import Login from "../pages/Login.jsx";
import PatientDetails from "../pages/PatientDetails.jsx";
import Profile from "../pages/Profile.jsx";
import Register from "../pages/Register.jsx";

// Keep every URL in one place and group pages by who is allowed to see them.
export default function AppRoutes() {
	return (
		<Routes>
			{/* Login and registration are public pages, so no sign-in is needed. */}
			<Route path="/" element={<Login />} />
			<Route path="/register" element={<Register />} />
			{/* Only patients can open these pages. */}
			<Route element={<RequireAuth role="PATIENT" />}>
				<Route
					path="/dashboard"
					element={
						<PatientLayout
							title={(user) => user?.firstName ? `Welcome, ${user.firstName}` : "Your dashboard"}
							description="Choose a section to see more information about your care."
						>
							<Dashboard />
						</PatientLayout>
					}
				/>
				<Route
					path="/appointments"
					element={
						<PatientLayout title="Appointments" description="Review your upcoming and past visits.">
							<Appointments />
						</PatientLayout>
					}
				/>
				<Route
					path="/doctors"
					element={
						<PatientLayout title="Doctors" description="Browse doctors registered with CarePoint.">
							<Doctors />
						</PatientLayout>
					}
				/>
				<Route
					path="/doctors/:id"
					element={
						<PatientLayout
							title="Doctor information"
							description="View the registered doctor's contact and professional information."
						>
							<DoctorDetails />
						</PatientLayout>
					}
				/>
				<Route
					path="/profile"
					element={
						<PatientLayout title="Profile" description="Your personal, contact, and medical information.">
							<Profile />
						</PatientLayout>
					}
				/>
			</Route>
			{/* Only doctors can open patient records and doctor tools. */}
			<Route element={<RequireAuth role="DOCTOR" />}>
				<Route
					path="/doctor-dashboard"
					element={
						<DoctorLayout
							title={(user) => user?.firstName ? `Welcome, Dr. ${user.firstName}` : "Doctor dashboard"}
							description="Review patient needs and manage the patients assigned to you."
						>
							<DoctorDashboard />
						</DoctorLayout>
					}
				/>
				<Route
					path="/assigned-patients"
					element={
						<DoctorLayout
							title="Assigned patients"
							description="Review patients you have taken on and open their profiles."
						>
							<AssignedPatients />
						</DoctorLayout>
					}
				/>
				<Route
					path="/doctor-profile"
					element={
						<DoctorLayout
							title="Doctor profile"
							description="Review and update your professional information."
						>
							<DoctorProfile />
						</DoctorLayout>
					}
				/>
				<Route
					path="/patients/:id"
					element={
						<DoctorLayout
							title="Patient information"
							description="Review and update this patient's information and your clinical notes."
						>
							<PatientDetails />
						</DoctorLayout>
					}
				/>
			</Route>
			{/* Unknown URLs return to the sign-in page. */}
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}
