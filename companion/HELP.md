# Sienna NDI Monitor TV (tvOS)

Selects the NDI source shown by Sienna [NDI Monitor TV](https://apps.apple.com/us/app/ndi-monitor-tv/id1489088858) on an Apple TV, over its web interface (port 8088).

NDI Monitor for macOS does not have this web interface, so this module cannot control it.

## Configuration

- **Address**: the IP address or hostname of the Apple TV that runs NDI Monitor TV.
- **Polling interval**: how often the sources are read, in milliseconds. 10000 (10 seconds) by default, 500 at least. With 0, the sources are read only once.

## Actions

- **Set Source By List**: choose one of the sources that NDI Monitor TV sees
- **Set Source By Name**: type the full name of the source, for example `STUDIO-PC (Camera 1)`
- **Clear The Current Source**

## Variables

- `current_source`: name of the source
- `current_source_index`: position of the source in the list, counted from 0
- `total_sources`: number of sources
