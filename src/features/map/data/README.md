# Yobe State administrative boundaries

`yobe-admin-boundaries.geojson` contains the Yobe State Admin 1 feature
(`adm1_pcode: NG036`) followed by its 17 Admin 2 LGA features. Original feature
properties, geometries, and coordinates are retained. The data was extracted
without simplifying or otherwise altering boundaries.

## Source

- Dataset: [Nigeria - Subnational Administrative Boundaries (COD-AB)](https://data.humdata.org/dataset/cod-ab-nga), version 01.
- Resource: [nga_admin_boundaries.geojson.zip](https://data.humdata.org/dataset/81ac1d38-f603-4a98-804d-325c658599a3/resource/7e30ec96-7f29-4ee8-9f4c-77633b353cbb/download/nga_admin_boundaries.geojson.zip) (resource ID `7e30ec96-7f29-4ee8-9f4c-77633b353cbb`).
- Source layers: `nga_admin1.geojson` and `nga_admin2.geojson`.
- Retrieved: 2026-11-28.
- Source organisations: Office for the Surveyor General of the Federation of Nigeria (OSGOF), Ehealth Africa, and the United Nations Cartographic Section (UNCS). The dataset was contributed by OCHA Nigeria and quality assured, configured, and published by OCHA Field Information Services (FIS) and HDX.

## Attribution and licence

HDX identifies the licence as **Creative Commons Attribution for
Intergovernmental Organisations (CC BY-IGO 3.0 IGO)**, licence ID `cc-by-igo`.
The [licence deed](https://creativecommons.org/licenses/by/3.0/igo/) permits
sharing and adaptation when its terms are followed. Give appropriate credit,
link to the licence, identify adaptations, and do not imply endorsement.

Suggested attribution:

> Source: OCHA Nigeria, *Nigeria - Subnational Administrative Boundaries
> (COD-AB)*, sourced from OSGOF, Ehealth Africa, and UNCS, via HDX. Adapted by
> extracting Yobe State (NG036) and its Admin 2 features. Licensed under
> [CC BY-IGO 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/).

**Unresolved metadata issue:** the HDX package metadata reports `isopen: false`
while declaring CC BY-IGO 3.0 IGO. The reason for this flag has not been
confirmed. This note preserves both metadata facts; seek clarification from
HDX/OCHA if the flag affects a release or reuse decision.

## Coordinate and geometry details

- CRS: `urn:ogc:def:crs:OGC:1.3:CRS84` (longitude, latitude coordinate order).
- Features: 1 Admin 1 state boundary and 17 Admin 2 LGA boundaries.
- Geometry types: 17 `Polygon` features and 1 `MultiPolygon` feature.
- The source feature properties are retained, including the administrative
  names and codes (`adm1_name`, `adm1_pcode`, `adm2_name`, `adm2_pcode`).
- No geometry simplification, reprojection, or coordinate edits were made.

The dataset notes state that the boundaries were reviewed on 2025-10-30, that
the source boundary data was last edited before publishing on 1996-10-01, and
that it was valid for humanitarian use from 2019-04-17. Verify the required
authoritative currency before using it as a legal or official boundary source.
