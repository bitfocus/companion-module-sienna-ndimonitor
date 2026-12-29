// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the polling interval was text
	(_context, { config }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.polling === 'string') {
			config.polling = Number(config.polling) || 0
			result.updatedConfig = config
		}
		return result
	},
]
