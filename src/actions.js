export function getActions(instance, sources) {
	return {
		set_source_list: {
			name: 'Set Source By List',
			options: [
				{
					type: 'dropdown',
					id: 'source',
					label: 'Source',
					default: sources[0] ?? '',
					choices: sources.length
						? sources.map((name) => ({ id: name, label: name }))
						: [{ id: '', label: 'No sources found.' }],
					// Sources that are offline are not in the list
					allowCustom: true,
				},
			],
			callback: ({ options }) => instance.device?.setSource(options.source),
		},
		set_source_name: {
			name: 'Set Source By Name',
			options: [{ type: 'textinput', id: 'source', label: 'Source', default: '', useVariables: true }],
			callback: ({ options }) => instance.device?.setSource(options.source),
		},
		set_source_clear: {
			name: 'Clear The Current Source',
			options: [],
			callback: () => instance.device?.clearSource(),
		},
	}
}
