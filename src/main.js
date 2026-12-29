import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { MIN_POLLING, getConfigFields } from './config.js'
import { NdiMonitor } from './monitor.js'
import { UpgradeScripts } from './upgrades.js'
import { VARIABLES } from './variables.js'

export { UpgradeScripts }

export default class NdiMonitorInstance extends InstanceBase {
	/** @type {NdiMonitor | undefined} */
	device
	#shownSources

	async init(config) {
		this.setVariableDefinitions(VARIABLES)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.#showSources([])
		this.device = new NdiMonitor(
			{ host: config.host, polling: config.polling && Math.max(config.polling, MIN_POLLING) },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onChange: () => this.#showState(),
			},
		)
		void this.device.poll()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#showState() {
		const { sources, currentSource } = this.device
		this.#showSources(sources)
		const index = sources.indexOf(currentSource)
		this.setVariableValues({
			current_source: currentSource,
			total_sources: sources.length,
			...(index >= 0 && { current_source_index: index }),
		})
	}

	#showSources(sources) {
		if (this.#shownSources?.join('\n') === sources.join('\n')) return
		this.#shownSources = sources
		this.setActionDefinitions(getActions(this, sources))
	}
}
