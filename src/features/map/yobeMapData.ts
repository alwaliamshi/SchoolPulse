import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson'
import yobeBoundariesUrl from './data/yobe-admin-boundaries.geojson?url'

const CRS84 = 'urn:ogc:def:crs:OGC:1.3:CRS84'

export type YobeBoundaryProperties = {
  adm0_pcode: string
  adm1_name: string
  adm1_pcode: string
  adm2_name?: string
  adm2_pcode?: string
  [key: string]: string | number | null | undefined
}

export type YobeBoundaryGeometry = Polygon | MultiPolygon
export type YobeBoundaryFeature = Feature<YobeBoundaryGeometry, YobeBoundaryProperties>
export type YobeBoundaryCollection = FeatureCollection<YobeBoundaryGeometry, YobeBoundaryProperties>
export type YobeLgaFeature = YobeBoundaryFeature & {
  properties: YobeBoundaryProperties & {
    adm2_name: string
    adm2_pcode: string
  }
}
export type YobeBounds = [[number, number], [number, number]]
export type YobeLga = {
  name: string
  code: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPosition(value: unknown): value is Position {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    value.every((coordinate) => typeof coordinate === 'number' && Number.isFinite(coordinate)) &&
    typeof value[0] === 'number' &&
    value[0] >= -180 &&
    value[0] <= 180 &&
    typeof value[1] === 'number' &&
    value[1] >= -90 &&
    value[1] <= 90
  )
}

function samePosition(first: Position, last: Position) {
  return first.length === last.length && first.every((coordinate, index) => coordinate === last[index])
}

function isLinearRing(value: unknown): value is Position[] {
  if (!Array.isArray(value) || value.length < 4 || !value.every(isPosition)) {
    return false
  }

  const first = value[0]
  const last = value[value.length - 1]

  return isPosition(first) && isPosition(last) && samePosition(first, last)
}

function isPolygonCoordinates(value: unknown): value is Position[][] {
  return Array.isArray(value) && value.length > 0 && value.every(isLinearRing)
}

function isMultiPolygonCoordinates(value: unknown): value is Position[][][] {
  return Array.isArray(value) && value.length > 0 && value.every(isPolygonCoordinates)
}

function isYobeProperties(value: unknown): value is YobeBoundaryProperties {
  return (
    isRecord(value) &&
    value.adm0_pcode === 'NG' &&
    value.adm1_name === 'Yobe' &&
    value.adm1_pcode === 'NG036' &&
    Object.values(value).every(
      (property) =>
        property === null ||
        typeof property === 'string' ||
        (typeof property === 'number' && Number.isFinite(property)),
    )
  )
}

function isYobeGeometry(value: unknown): value is YobeBoundaryGeometry {
  if (!isRecord(value)) {
    return false
  }

  if (value.type === 'Polygon') {
    return isPolygonCoordinates(value.coordinates)
  }

  if (value.type === 'MultiPolygon') {
    return isMultiPolygonCoordinates(value.coordinates)
  }

  return false
}

function isYobeFeature(value: unknown): value is YobeBoundaryFeature {
  if (!isRecord(value) || value.type !== 'Feature' || !isYobeProperties(value.properties)) {
    return false
  }

  const lgaCode = value.properties.adm2_pcode
  const hasLgaCode = typeof lgaCode === 'string'
  const hasLgaName = typeof value.properties.adm2_name === 'string'

  if (hasLgaCode !== hasLgaName || (hasLgaCode && !lgaCode.startsWith('NG036'))) {
    return false
  }

  return isYobeGeometry(value.geometry)
}

function isYobeLgaFeature(feature: YobeBoundaryFeature): feature is YobeLgaFeature {
  return typeof feature.properties.adm2_name === 'string' && typeof feature.properties.adm2_pcode === 'string'
}

function isYobeBoundaryCollection(value: unknown): value is YobeBoundaryCollection {
  if (
    !isRecord(value) ||
    value.type !== 'FeatureCollection' ||
    !isRecord(value.crs) ||
    !isRecord(value.crs.properties) ||
    value.crs.properties.name !== CRS84 ||
    !Array.isArray(value.features)
  ) {
    return false
  }

  const features = value.features.filter(isYobeFeature)

  if (features.length !== value.features.length) {
    return false
  }

  const stateFeatures = features.filter((feature) => !isYobeLgaFeature(feature))
  const lgaFeatures = features.filter(isYobeLgaFeature)
  const lgaCodes = lgaFeatures.map((feature) => feature.properties.adm2_pcode)

  return (
    stateFeatures.length === 1 &&
    stateFeatures[0].properties.adm1_pcode === 'NG036' &&
    lgaFeatures.length === 17 &&
    new Set(lgaCodes).size === lgaCodes.length
  )
}

export function parseYobeBoundaryCollection(value: unknown): YobeBoundaryCollection {
  if (!isYobeBoundaryCollection(value)) {
    throw new Error('The boundary data is not a valid CRS84 Yobe FeatureCollection with 17 unique LGAs.')
  }

  return value
}

export function getYobeLgas(collection: YobeBoundaryCollection): YobeLga[] {
  return collection.features
    .filter(isYobeLgaFeature)
    .map((feature) => ({
      name: feature.properties.adm2_name,
      code: feature.properties.adm2_pcode,
    }))
    .sort((first, second) => first.name.localeCompare(second.name))
}

export function getYobeBounds(collection: YobeBoundaryCollection): YobeBounds {
  const bounds = {
    west: Number.POSITIVE_INFINITY,
    south: Number.POSITIVE_INFINITY,
    east: Number.NEGATIVE_INFINITY,
    north: Number.NEGATIVE_INFINITY,
  }

  function visitCoordinates(value: unknown) {
    if (!Array.isArray(value)) {
      return
    }

    if (typeof value[0] === 'number' && typeof value[1] === 'number') {
      bounds.west = Math.min(bounds.west, value[0])
      bounds.south = Math.min(bounds.south, value[1])
      bounds.east = Math.max(bounds.east, value[0])
      bounds.north = Math.max(bounds.north, value[1])
      return
    }

    value.forEach(visitCoordinates)
  }

  collection.features.forEach((feature) => visitCoordinates(feature.geometry.coordinates))

  if (!Number.isFinite(bounds.west) || !Number.isFinite(bounds.south)) {
    throw new Error('The Yobe boundary data does not contain usable coordinates.')
  }

  return [
    [bounds.west, bounds.south],
    [bounds.east, bounds.north],
  ]
}

export { yobeBoundariesUrl }
