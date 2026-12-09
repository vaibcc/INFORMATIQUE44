# Photographic homepage (Informatique44)

The homepage now uses the approved photographic interior, not the former Three.js scene. The HTML, responsive layout, room navigation and service-card controls are independent of the photograph. The image is the middle photographic area cropped from the user's approved mockup; header, title and cards are recreated in HTML.

## Required asset

Upload the supplied 1536 × 554 WebP to `assets/maison-services.webp`. The current GitHub connector cannot directly access the chat attachment's binary. Until the file is uploaded, the homepage displays the existing `assets/maison-1.webp` fallback without room hotspots. No external image CDN or dependencies.

The interactive photo pan/zoom uses a single photograph. It is not the final nested 33-image AERIS compositor. The original source includes the room labels. The actual photo, responsive rendering and cross-browser interactions must be verified after uploading the asset. Existing practical information, contact and booking links remain unchanged.
