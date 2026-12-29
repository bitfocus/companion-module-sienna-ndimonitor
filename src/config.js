export const DEFAULT_POLLING = 10_000
export const MIN_POLLING = 500

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the NDI Monitor computer',
			width: 8,
			default: '192.168.75.101',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'polling',
			label: 'Polling interval (ms)',
			description: '0 reads the sources only once',
			width: 4,
			default: DEFAULT_POLLING,
			min: 0,
			max: 3_600_000,
		},
	]
}
