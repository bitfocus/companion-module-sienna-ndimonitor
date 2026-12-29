import { InstanceStatus } from '@companion-module/base'

const PORT = 8088
const TIMEOUT = 5000
const RETRY = 10_000

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

export class NdiMonitor {
	/** @type {string[]} */
	sources = []
	/** @type {string | undefined} */
	currentSource

	#base
	#polling
	#events
	#timer
	#abort = new AbortController()

	/**
	 * @param {{ host: string, polling: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function }} events
	 */
	constructor({ host, polling }, events) {
		this.#events = events
		this.#polling = polling
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the Apple TV')
			return
		}
		this.#base = `http://${host.includes(':') ? `[${host}]` : host}:${PORT}`
		events.onStatus(InstanceStatus.Connecting)
	}

	destroy() {
		clearTimeout(this.#timer)
		this.#abort.abort()
	}

	/** Reads the sources, and keeps doing so */
	async poll() {
		if (!this.#base) return
		clearTimeout(this.#timer)
		let wait = this.#polling
		try {
			this.sources = parseSources(await this.#get('/ndisources.xml'))
			this.currentSource = decode((await this.#get('/currentsource.xml')).trim())
			this.#events.onChange()
		} catch (err) {
			this.#failed('Reading the sources', err)
			wait ||= RETRY
		}
		if (wait && !this.#abort.signal.aborted) this.#timer = setTimeout(() => this.poll(), wait)
	}

	setSource(name) {
		return this.#command(`/setsource.xml?ndisource=${encodeURIComponent(name)}`)
	}

	clearSource() {
		return this.#command('/clearsource.xml')
	}

	async #command(path) {
		if (!this.#base) return
		try {
			await this.#get(path)
		} catch (err) {
			this.#failed('Setting the source', err)
		}
	}

	async #get(path) {
		const response = await fetch(this.#base + path, {
			signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
		})
		const text = await response.text()
		if (!response.ok) throw new Error(`HTTP ${response.status}`)
		this.#events.onStatus(InstanceStatus.Ok)
		return text
	}

	#failed(what, err) {
		if (this.#abort.signal.aborted) return
		const reason = describe(err)
		this.#events.onStatus(InstanceStatus.ConnectionFailure, reason)
		this.#events.onLog('warn', `${what} failed: ${reason}`)
	}
}

/** @param {string} xml `<NDI_SOURCES><NAME>…</NAME>…</NDI_SOURCES>` */
export function parseSources(xml) {
	return [...xml.matchAll(/<NAME>([^<]*)<\/NAME>/g)].map(([, name]) => decode(name))
}

function decode(text) {
	return text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, decimal, hex, name) => {
		if (name) return ENTITIES[name] ?? all
		return String.fromCodePoint(decimal ? Number(decimal) : parseInt(hex, 16))
	})
}

function describe(err) {
	if (err.name === 'TimeoutError') return 'NDI Monitor TV does not answer'
	if (err.cause?.code === 'ECONNREFUSED')
		return 'Connection refused. Is NDI Monitor TV running on the Apple TV? The macOS app is not supported.'
	return err.cause?.message || err.message
}
