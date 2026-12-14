// Lets a doctor create and edit private or patient-shared notes.
import { useState } from "react";
import { apiRequest } from "../../lib/api.js";

// Keep the note form and note list for one selected patient together.
export default function DoctorNotesSection({ patientId, notes, setNotes }) {
	const [diagnosis, setDiagnosis] = useState("");
	const [shareNewNote, setShareNewNote] = useState(false);
	const [editingNoteId, setEditingNoteId] = useState(null);
	const [editingDiagnosis, setEditingDiagnosis] = useState("");
	const [editingNoteShared, setEditingNoteShared] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	// Send a new note to the API, then add its saved version to the page.
	async function handleAddNote(event) {
		event.preventDefault();
		setError("");
		setNotice("");
		setSaving(true);
		try {
			const note = await apiRequest(`/patients/${encodeURIComponent(patientId)}/notes`, {
				method: "POST",
				body: { diagnosis, shared: shareNewNote },
			});
			setNotes((current) => [note, ...current]);
			setDiagnosis("");
			setShareNewNote(false);
			setNotice("Your patient update has been saved.");
		} catch (saveError) {
			setError(saveError.message);
		} finally {
			setSaving(false);
		}
	}

	// Copy the selected note into the edit form.
	function beginNoteEdit(note) {
		setEditingNoteId(note.id);
		setEditingDiagnosis(note.diagnosis);
		setEditingNoteShared(note.shared);
		setError("");
		setNotice("");
	}

	// Save edits and replace the old note in the visible list.
	async function handleNoteSave(event) {
		event.preventDefault();
		setError("");
		setNotice("");
		try {
			const updatedNote = await apiRequest(
				`/patients/${encodeURIComponent(patientId)}/notes/${encodeURIComponent(editingNoteId)}`,
				{
					method: "PATCH",
					body: { diagnosis: editingDiagnosis, shared: editingNoteShared },
				},
			);
			setNotes((current) => current.map((note) => (
				note.id === updatedNote.id ? updatedNote : note
			)));
			setEditingNoteId(null);
			setNotice("Your patient update has been updated.");
		} catch (saveError) {
			setError(saveError.message);
		}
	}

	// Show the add form, status messages, and existing notes.
	return (
		<section className="portal-card doctor-notes-section">
			<h2>Your diagnosis and patient updates</h2>
			<p>Notes are private to you unless you choose to share them with the patient.</p>
			{error && <p className="form-error" role="alert">{error}</p>}
			{notice && <p role="status">{notice}</p>}
			<form className="profile-form" onSubmit={handleAddNote}>
				<label htmlFor="doctor-diagnosis">Diagnosis or clinical update</label>
				<textarea
					id="doctor-diagnosis"
					value={diagnosis}
					onChange={(event) => setDiagnosis(event.target.value)}
					rows="4"
					required
				/>
				<label className="checkbox-label">
					<input type="checkbox" checked={shareNewNote} onChange={(event) => setShareNewNote(event.target.checked)} />
					Share this update with the patient
				</label>
				<div className="profile-form-actions">
					<button type="submit" disabled={saving}>{saving ? "Saving…" : "Save update"}</button>
				</div>
			</form>

			{/* Doctors can edit each note and see whether the patient can view it. */}
			<div className="doctor-notes-list">
				{notes.length === 0 && <p>No notes have been added for this patient.</p>}
				{notes.map((note) => (
					<article className="doctor-note" key={note.id}>
						{editingNoteId === note.id ? (
							<form className="profile-form" onSubmit={handleNoteSave}>
								<label htmlFor={`diagnosis-${note.id}`}>Diagnosis or clinical update</label>
								<textarea
									id={`diagnosis-${note.id}`}
									value={editingDiagnosis}
									onChange={(event) => setEditingDiagnosis(event.target.value)}
									rows="4"
									required
								/>
								<label className="checkbox-label">
									<input type="checkbox" checked={editingNoteShared} onChange={(event) => setEditingNoteShared(event.target.checked)} />
									Share this update with the patient
								</label>
								<div className="profile-form-actions">
									<button type="submit">Save changes</button>
									<button type="button" className="secondary-button" onClick={() => setEditingNoteId(null)}>Cancel</button>
								</div>
							</form>
						) : (
							<>
								<p className="note-visibility">{note.shared ? "Shared with patient" : "Private to you"}</p>
								<p>{note.diagnosis}</p>
								<p className="note-date">{note.createdAt}{note.updatedAt !== note.createdAt ? ` · Updated ${note.updatedAt}` : ""}</p>
								<button type="button" className="secondary-button" onClick={() => beginNoteEdit(note)}>
									Edit update
								</button>
							</>
						)}
					</article>
				))}
			</div>
		</section>
	);
}
