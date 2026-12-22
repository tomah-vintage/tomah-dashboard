<script lang="ts">
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';
  import type { Map, Marker } from 'leaflet';

  export let latitude: number = 47.9143;
  export let longitude: number = 106.9167;
  export let onLocationChange: (lat: number, lng: number) => void = () => {};

  // Helper function to limit coordinate precision to max 6 decimal places
  function limitCoordinatePrecision(coord: number): number {
    // Limit to 6 decimal places to match backend validation
    return parseFloat(coord.toFixed(6));
  }

  let mapContainer: HTMLElement;
  let map: Map;
  let marker: Marker;

  onMount(async () => {
    if (browser) {
      // Dynamic import for Leaflet to avoid SSR issues
      const L = await import('leaflet');
      
      // Ensure we have valid coordinates
      const validLat = typeof latitude === 'number' ? latitude : 47.9143;
      const validLng = typeof longitude === 'number' ? longitude : 106.9167;
      
      // Initialize map
      map = L.map(mapContainer).setView([validLat, validLng], 13);

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      // Create marker
      marker = L.marker([validLat, validLng], {
        draggable: true
      }).addTo(map);

      // Handle marker drag
      marker.on('dragend', function(e) {
        const position = marker.getLatLng();
        latitude = limitCoordinatePrecision(position.lat);
        longitude = limitCoordinatePrecision(position.lng);
        onLocationChange(latitude, longitude);
      });

      // Handle map click
      map.on('click', function(e) {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        latitude = limitCoordinatePrecision(lat);
        longitude = limitCoordinatePrecision(lng);
        onLocationChange(latitude, longitude);
      });

      // Import and set default icon (fixes Leaflet icon issue)
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });
    }
  });

  // Update marker position when props change
  $: if (map && marker && typeof latitude === 'number' && typeof longitude === 'number') {
    marker.setLatLng([latitude, longitude]);
    map.setView([latitude, longitude]);
  }

  function getCurrentLocation() {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = limitCoordinatePrecision(position.coords.latitude);
          const lng = limitCoordinatePrecision(position.coords.longitude);
          latitude = lat;
          longitude = lng;
          if (map && marker) {
            marker.setLatLng([lat, lng]);
            map.setView([lat, lng], 13);
          }
          onLocationChange(lat, lng);
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  }
</script>

<svelte:head>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
</svelte:head>

<div class="grid gap-5">
  <div class="relative">
    <div bind:this={mapContainer} class="z-0 h-80 w-full rounded-lg border border-line bg-sunken"></div>
    <button
      type="button"
      on:click={getCurrentLocation}
      class="q-btn q-btn--secondary q-btn--sm absolute top-3 right-3 z-[500]"
    >
      Одоогийн байршил
    </button>
  </div>
  <p class="q-help">Зураг дээр дарж эсвэл тэмдэглэгээг чирж байршлаа сонгоно.</p>
  <div class="q-row">
    <div class="q-field">
      <label class="q-label" for="map-lat">Өргөрөг</label>
      <input class="q-input num" id="map-lat" value={typeof latitude === 'number' ? latitude.toFixed(6) : ''} disabled />
    </div>
    <div class="q-field">
      <label class="q-label" for="map-lng">Уртраг</label>
      <input class="q-input num" id="map-lng" value={typeof longitude === 'number' ? longitude.toFixed(6) : ''} disabled />
    </div>
  </div>
</div>
