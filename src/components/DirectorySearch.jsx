// A reusable search box for either patient or doctor directories.
export default function DirectorySearch({
	entity,
	query,
	onQueryChange,
	matchCount,
	totalCount,
	placeholder,
}) {
	return (
		<div className="directory-search">
			{/* Match the label to the input so screen readers know what to search. */}
			<label htmlFor={`${entity}-search-input`}>Search {entity}</label>
			{/* Send each typed value back to the page so it can filter its list. */}
			<input
				id={`${entity}-search-input`}
				type="search"
				value={query}
				onChange={(event) => onQueryChange(event.target.value)}
				placeholder={placeholder}
			/>
			{/* Tell the user how many records match their search. */}
			<p aria-live="polite">
				{query.trim()
					? `${matchCount} of ${totalCount} ${entity} found`
					: `${totalCount} ${entity}`}
			</p>
		</div>
	);
}
