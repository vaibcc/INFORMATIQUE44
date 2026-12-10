# Informatique 44 — Lumen implementation decision

Approved reference: Lumen / Showroom by Nico Sutheimer, MIT, bfa20510cacbb0190c9fc6aec432935db1018a23.
Original: https://github.com/sutheimernico/showroom/tree/bfa20510cacbb0190c9fc6aec432935db1018a23/designs/01-house-walkthrough

This implementation replaces the bounded device illustration with the actual Lumen architectural scene, retaining the upstream camera curves, procedural house geometry, sky/water/grass shaders, PBR maps, furniture models, time-of-day lighting, and adaptive GPU quality system. The native HTML service chapters and direct booking are always available. No click-to-enter screen, no Gaussian splat or paid template.

- Eight full-screen chapters: identity, six services, appointment. Native scroll maps to Lumen's continuous exterior camera path; the building is not a literal entrance users must navigate.
- Added laptop, router and phone in the scene. The original Lumen camera travels around the exterior, not through interior rooms.
- GPU WebGL rendering, AgX filmic tone mapping, real-time shadow maps, PMREM environmental lighting, and adaptive rendering. Low tier renders directly without expensive postprocessing; higher tiers use bloom/grade, high tier GTAO.
- Three.js 0.185.0 and addons are pinned via jsDelivr; upstream CC0 models and PBR textures are fetched from the pinned public commit via jsDelivr. No build pipeline or new paid subscription. External CDN availability and asset bandwidth are dependencies.
- The upstream island tree GLTF references a missing 40,686,576-byte BIN; omitted to avoid a known missing-asset request. CC0 indoor plants and furniture and original hedges remain.
- Existing phone, email, Cal.com, €70/h, 25 municipalities, evenings/weekends, AI courses from February 2027, technician identity and process preserved. Legacy files are retained for rollback but not loaded.
- Source-level verification only at commit creation; browser visual/GPU verification and mobile benchmark remain outstanding. Asset requests and exact rendered appearance must be tested before describing it as production-validated.

## Upstream notices
# Sources

- `island_tree_02/` — Poly Haven photoscan (polyhaven.com/a/island_tree_02), CC0. gltf 1k version.
- `sofa_03/`, `ArmChair_01/`, `coffee_table_round_01/`, `dining_table/`, `dining_chair_02/`,
  `anthurium_botany_01/` — Poly Haven photoscans/models (polyhaven.com/a/<slug>), CC0. gltf 1k versions,
  downloaded via the files API (api.polyhaven.com/files/<slug>).

# House walkthrough texture sources

PBR materials for the photoreal surfaces in this design. Each material is a
diffuse + GL-normal + roughness triplet, tiled with per-material `repeat`
tuned to the dominant face's world size (see `pbr()` in `index.html`).

## All maps — Poly Haven

Every texture is from **[Poly Haven](https://polyhaven.com/textures)**, released
under **CC0 1.0** (public domain). No attribution is required; this note exists
for provenance and reproducibility only.

| Material | Surface | Files (`_diff` / `_nor_gl` / `_rough`) | Resolution |
|----------|---------|------------------------------------------|------------|
| `wood_floor_deck` | Interior wood floor | `wood_floor_deck_{diff,nor_gl,rough}_1k.jpg` | 1024×1024 |
| `painted_plaster_wall` | Warm interior walls | `painted_plaster_wall_{diff,nor_gl,rough}_1k.jpg` | 1024×1024 |
| `concrete_floor_02` | Concrete slab / base | `concrete_floor_02_{diff,nor_gl,rough}_1k.jpg` | 1024×1024 |
| `patterned_concrete_pavers_03` | Terrace pavers | `patterned_concrete_pavers_03_{diff,nor_gl,rough}_1k.jpg` | 1024×1024 |

## `grass001` — ambientCG

The lawn ground initially used Poly Haven's `leafy_grass`, which turned out to
be brown leaf litter, not turf. Replaced with
**[ambientCG Grass001](https://ambientcg.com/view?id=Grass001)** (CC0 1.0,
public domain), `1K-JPG` variant, files renamed to the repo convention:

| Material | Surface | Files (`_diff` / `_nor_gl` / `_rough`) | Resolution |
|----------|---------|------------------------------------------|------------|
| `grass001` | Lawn ground | `grass001_{diff,nor_gl,rough}_1k.jpg` | 1024×1024 |

## Conventions

- **Colour space:** diffuse maps are `SRGBColorSpace`; normal and roughness maps
  are `NoColorSpace` (linear data).
- **Normals:** `nor_gl` is the NormalGL (OpenGL/+Y) convention — three.js'
  default for `normalMap`, so no green-channel flip is needed.
- **Warm tint:** `painted_plaster_wall` and `concrete_floor_02` carry a warm
  albedo `color` in the material that multiplies the neutral diffuse map, so the
  golden-hour light keeps its honey cast. See `index.html`.

Download URL pattern (1k JPG):
`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/<name>/<name>_<map>_1k.jpg`

