import { useEffect, useMemo, useState } from 'react'
import {
  getYobeBounds,
  getYobeLgas,
  parseYobeBoundaryCollection,
  yobeBoundariesUrl,
  type YobeBoundaryCollection,
} from './yobeMapData'
import YobeMap from './YobeMap'
import './MapPreview.css'

export default function MapPreview() {
  const [boundaries, setBoundaries] = useState<YobeBoundaryCollection | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [selectedLgaCode, setSelectedLgaCode] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadBoundaries() {
      setBoundaries(null)
      setLoadError(null)

      try {
        const response = await fetch(yobeBoundariesUrl, { signal: controller.signal })

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}.`)
        }

        const data: unknown = await response.json()
        setBoundaries(parseYobeBoundaryCollection(data))
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        setLoadError(error instanceof Error ? error.message : 'An unexpected error occurred.')
      }
    }

    void loadBoundaries()

    return () => controller.abort()
  }, [retryCount])

  const lgas = useMemo(() => (boundaries ? getYobeLgas(boundaries) : []), [boundaries])
  const selectedLga = lgas.find((lga) => lga.code === selectedLgaCode) ?? null
  const bounds = boundaries ? getYobeBounds(boundaries) : null

  return (
    <div className="map-preview-page">
      <header className="map-preview-heading">
        <p className="map-preview-eyebrow">SchoolPulse Yobe · Geographic prototype</p>
        <h1>Yobe State Interactive Map</h1>
        <p>
          Explore the state boundary and its 17 local government areas. Select an LGA on the
          map or in the list to view its name and administrative code.
        </p>
      </header>

      {loadError ? (
        <section className="map-preview-load-error" role="alert" aria-live="assertive">
          <h2>Boundary data could not be loaded</h2>
          <p>{loadError}</p>
          <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
            Try again
          </button>
        </section>
      ) : boundaries && bounds ? (
        <div className="map-preview-layout">
          <section className="map-preview-map-card" aria-label="Yobe State map">
            <header className="map-preview-map-heading">
              <div>
                <p>Administrative boundaries</p>
                <h2>Yobe State</h2>
              </div>
              <span>{lgas.length} local government areas</span>
            </header>
            <YobeMap
              boundaries={boundaries}
              bounds={bounds}
              selectedLgaCode={selectedLgaCode}
              onSelectLga={setSelectedLgaCode}
            />
          </section>

          <aside className="map-preview-sidebar">
            <section className="map-preview-panel map-preview-selection" aria-live="polite">
              <div className="map-preview-panel-heading">
                <h2>Selected LGA</h2>
                <button
                  type="button"
                  className="map-preview-clear"
                  onClick={() => setSelectedLgaCode(null)}
                  disabled={!selectedLga}
                >
                  Clear selection
                </button>
              </div>
              {selectedLga ? (
                <dl>
                  <div>
                    <dt>Name</dt>
                    <dd>{selectedLga.name}</dd>
                  </div>
                  <div>
                    <dt>Administrative code</dt>
                    <dd>
                      <code>{selectedLga.code}</code>
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="map-preview-empty-selection">
                  Select an LGA on the map or from the list.
                </p>
              )}
            </section>

            <section className="map-preview-panel map-preview-list-panel" aria-labelledby="map-preview-lga-heading">
              <div className="map-preview-panel-heading">
                <h2 id="map-preview-lga-heading">Local Government Areas</h2>
                <span>{lgas.length}</span>
              </div>
              <ul className="map-preview-lga-list">
                {lgas.map((lga) => (
                  <li key={lga.code}>
                    <button
                      type="button"
                      className={selectedLgaCode === lga.code ? 'is-selected' : ''}
                      aria-pressed={selectedLgaCode === lga.code}
                      onClick={() => setSelectedLgaCode(lga.code)}
                    >
                      <span>{lga.name}</span>
                      <code>{lga.code}</code>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="map-preview-note">
                School markers are not shown; verified school locations are not yet available.
              </p>
            </section>
          </aside>
        </div>
      ) : (
        <p className="map-preview-loading" role="status" aria-live="polite">
          Loading validated Yobe boundary data…
        </p>
      )}
    </div>
  )
}
