// Patients see only notes that a doctor has explicitly shared with them.
export default function SharedDoctorNotes({ notes }) {
	return (
		<section className="portal-card doctor-notes-section">
			<h2>Updates shared by your doctors</h2>
			{notes.length === 0 && <p>No doctor updates have been shared with you.</p>}
			<div className="doctor-notes-list">
				{notes.map((note) => (
					<article className="doctor-note" key={note.id}>
						<p className="note-visibility">Shared by Dr. {note.doctorName}</p>
						<p>{note.diagnosis}</p>
						<p className="note-date">{note.createdAt}{note.updatedAt !== note.createdAt ? ` · Updated ${note.updatedAt}` : ""}</p>
					</article>
				))}
			</div>
		</section>
	);
}
