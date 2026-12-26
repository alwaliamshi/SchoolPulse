import { Layer, Map, NavigationControl, Source, type MapLayerMouseEvent } from '@vis.gl/react-maplibre'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import type { FilterSpecification, StyleSpecification } from 'maplibre-gl'
import { useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { YobeBoundaryCollection, YobeBounds } from './yobeMapData'

const sourceId = 'yobe-administrative-boundaries'
const stateFilter: FilterSpecification = ['!', ['has', 'adm2_pcode']]
const lgaFilter: FilterSpecification = ['has', 'adm2_pcode']

const neutralMapStyle: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'schoolpulse-neutral-background',
      type: 'background',
      paint: {
        'background-color': '#eaf3ec',
      },
    },
  ],
}

type YobeMapProps = {
  boundaries: YobeBoundaryCollection
  bounds: YobeBounds
  selectedLgaCode: string | null
  onSelectLga: (code: string) => void
}

export default function YobeMap({
  boundaries,
  bounds,
  selectedLgaCode,
  onSelectLga,
}: YobeMapProps) {
  const [mapLoaded, setMapLoaded] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)

  function handleMapClick(event: MapLayerMouseEvent) {
    const feature = event.features?.find((item) => item.layer.id === 'yobe-lga-fill')
    const code = feature?.properties?.adm2_pcode

    if (typeof code === 'string') {
      onSelectLga(code)
    }
  }

  return (
    <div className="yobe-map-shell">
      {mapError ? (
        <p className="yobe-map-error" role="alert">
          The map could not be rendered: {mapError}
        </p>
      ) : null}
      <div className="yobe-map-frame" role="region" aria-label="Interactive map of Yobe State and its local government areas">
        {!mapLoaded && !mapError ? (
          <div className="yobe-map-status" role="status" aria-live="polite">
            Rendering the Yobe boundary map…
          </div>
        ) : null}
        <Map
          aria-label="Yobe State map"
          mapStyle={neutralMapStyle}
          initialViewState={{
            bounds,
            fitBoundsOptions: {
              padding: 36,
              maxZoom: 7,
            },
          }}
          interactiveLayerIds={['yobe-lga-fill']}
          workerUrl={maplibreWorkerUrl}
          onClick={handleMapClick}
          onLoad={() => setMapLoaded(true)}
          onError={(event) => setMapError(event.error.message)}
          style={{ width: '100%', height: '100%' }}
        >
          <Source id={sourceId} type="geojson" data={boundaries}>
            <Layer
              id="yobe-state-fill"
              type="fill"
              filter={stateFilter}
              paint={{
                'fill-color': '#e5f1e8',
                'fill-opacity': 1,
              }}
            />
            <Layer
              id="yobe-lga-fill"
              type="fill"
              filter={lgaFilter}
              paint={{
                'fill-color': [
                  'case',
                  ['==', ['get', 'adm2_pcode'], selectedLgaCode ?? ''],
                  '#a9dfb8',
                  '#f5faf6',
                ],
                'fill-opacity': 0.96,
              }}
            />
            <Layer
              id="yobe-lga-borders"
              type="line"
              filter={lgaFilter}
              paint={{
                'line-color': '#8eb39a',
                'line-width': 1.15,
              }}
            />
            <Layer
              id="yobe-selected-lga-border"
              type="line"
              filter={['all', ['has', 'adm2_pcode'], ['==', ['get', 'adm2_pcode'], selectedLgaCode ?? '']]}
              paint={{
                'line-color': '#08763f',
                'line-width': 3,
              }}
            />
            <Layer
              id="yobe-state-border"
              type="line"
              filter={stateFilter}
              paint={{
                'line-color': '#075f34',
                'line-width': 4,
              }}
              layout={{
                'line-join': 'round',
              }}
            />
          </Source>
          <NavigationControl position="top-right" />
        </Map>
      </div>
    </div>
  )
}
