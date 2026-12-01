let leaflet;

function loadLeaflet() {
  if (globalThis.L) return Promise.resolve(globalThis.L);
  leaflet ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve(globalThis.L);
    script.onerror = () => {
      script.remove();
      reject(new Error('Nie udało się wczytać mapy.'));
    };
    document.head.append(script);
  }).catch((error) => {
    leaflet = undefined;
    throw error;
  });
  return leaflet;
}

export class LocationMap extends HTMLElement {
  async connectedCallback() {
    const container = this.querySelector('[data-map]');
    if (!container) return;
    const connection = {};
    this.connection = connection;
    container.textContent = '';

    try {
      const L = await loadLeaflet();
      if (this.connection !== connection) return;

      const center = [Number(this.getAttribute('latitude')), Number(this.getAttribute('longitude'))];
      this.map = L.map(container).setView(center, Number(this.getAttribute('zoom')));
      L.tileLayer(this.getAttribute('tiles'), {
        attribution: this.getAttribute('attribution') ?? '',
        id: this.getAttribute('tile-style'),
        tileSize: Number(this.getAttribute('tile-size') ?? 256),
        zoomOffset: Number(this.getAttribute('zoom-offset') ?? 0),
        maxZoom: Number(this.getAttribute('max-zoom') ?? 18),
      }).addTo(this.map);

      const marker = L.marker(center).addTo(this.map);
      const popup = this.querySelector('template');
      if (popup) {
        const content = document.createElement('div');
        content.append(popup.content.cloneNode(true));
        marker.bindPopup(content).openPopup();
      }
    } catch {
      if (this.connection !== connection) return;
      this.map?.remove();
      this.map = undefined;
      container.textContent = 'Nie udało się wczytać mapy.';
    }
  }

  disconnectedCallback() {
    this.connection = undefined;
    this.map?.remove();
    this.map = undefined;
  }
}

customElements.define('location-map', LocationMap);
