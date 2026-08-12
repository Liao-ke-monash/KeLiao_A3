<template>
  <div>
    <h1 class="text-center">Find Local Services</h1>
    <p class="text-center text-muted mb-4">
      Search for a local service, use your location, and view a simple route.
    </p>

    <form class="row g-2 mb-3" @submit.prevent="searchPlaces">
      <div class="col-12 col-md-8">
        <label for="place-search" class="form-label">Search for a place</label>
        <input
          id="place-search"
          v-model="searchText"
          type="search"
          class="form-control"
          placeholder="For example, library or community centre"
        />
      </div>
      <div class="col-12 col-md-4 d-flex align-items-end gap-2">
        <button type="submit" class="btn btn-success" :disabled="isSearching">
          {{ isSearching ? 'Searching...' : 'Search' }}
        </button>
        <button type="button" class="btn btn-outline-secondary" @click="findMyLocation">
          Use my location
        </button>
      </div>
    </form>

    <p class="visually-hidden" aria-live="polite">{{ mapMessage }}</p>
    <p v-if="visibleMessage" class="alert alert-info" role="status">{{ visibleMessage }}</p>

    <div v-if="searchResults.length" class="mb-3">
      <h2 class="h5">Search results</h2>
      <div class="list-group">
        <button
          v-for="place in searchResults"
          :key="place.place_id"
          type="button"
          class="list-group-item list-group-item-action"
          @click="selectPlace(place)"
        >
          {{ place.display_name }}
        </button>
      </div>
    </div>

    <div ref="mapElement" class="service-map" role="region" aria-label="Map of local services"></div>

    <section v-if="selectedPlace" class="border p-3 mt-3">
      <h2 class="h5">Selected place</h2>
      <p class="mb-3">{{ selectedPlace.display_name }}</p>
      <button type="button" class="btn btn-success" :disabled="!userLocation" @click="getDirections">
        Get directions from my location
      </button>
      <p v-if="!userLocation" class="small text-muted mt-2 mb-0">
        Select Use my location before getting directions.
      </p>
      <p v-if="routeMessage" class="mt-2 mb-0" aria-live="polite">{{ routeMessage }}</p>
    </section>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const mapElement = ref(null)
const searchText = ref('')
const searchResults = ref([])
const selectedPlace = ref(null)
const userLocation = ref(null)
const isSearching = ref(false)
const mapMessage = ref('')
const visibleMessage = ref('')
const routeMessage = ref('')

let map
let placeMarker
let locationMarker
let routeLine

onMounted(() => {
  map = L.map(mapElement.value).setView([-37.8136, 144.9631], 11)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map)
})

onBeforeUnmount(() => {
  if (map) {
    map.remove()
  }
})

const searchPlaces = async () => {
  const keyword = searchText.value.trim()

  if (!keyword) {
    visibleMessage.value = 'Please enter a place or service to search for.'
    mapMessage.value = visibleMessage.value
    return
  }

  isSearching.value = true
  visibleMessage.value = ''
  routeMessage.value = ''

  try {
    const searchUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(keyword)}`
    const response = await fetch(searchUrl)
    const results = await response.json()

    searchResults.value = results
    visibleMessage.value = results.length ? 'Choose a place from the search results.' : 'No places were found. Try another search.'
    mapMessage.value = visibleMessage.value
  } catch {
    visibleMessage.value = 'The place search is not available right now. Please try again.'
    mapMessage.value = visibleMessage.value
  } finally {
    isSearching.value = false
  }
}

const selectPlace = (place) => {
  selectedPlace.value = place
  routeMessage.value = ''
  const coordinates = [Number(place.lat), Number(place.lon)]

  if (placeMarker) {
    map.removeLayer(placeMarker)
  }

  placeMarker = L.circleMarker(coordinates, {
    color: '#146c63',
    fillColor: '#146c63',
    fillOpacity: 0.8,
    radius: 9,
  }).addTo(map)

  placeMarker.bindPopup(place.display_name).openPopup()
  map.setView(coordinates, 15)
  mapMessage.value = `Selected ${place.display_name}.`
}

const findMyLocation = () => {
  if (!navigator.geolocation) {
    visibleMessage.value = 'Your browser does not support location services.'
    mapMessage.value = visibleMessage.value
    return
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      userLocation.value = [position.coords.latitude, position.coords.longitude]

      if (locationMarker) {
        map.removeLayer(locationMarker)
      }

      locationMarker = L.circleMarker(userLocation.value, {
        color: '#0d6efd',
        fillColor: '#0d6efd',
        fillOpacity: 0.8,
        radius: 9,
      }).addTo(map)

      locationMarker.bindPopup('Your location').openPopup()
      map.setView(userLocation.value, 14)
      visibleMessage.value = 'Your location was added to the map.'
      mapMessage.value = visibleMessage.value
    },
    () => {
      visibleMessage.value = 'Your location could not be found. Please allow location access and try again.'
      mapMessage.value = visibleMessage.value
    },
  )
}

const getDirections = async () => {
  if (!userLocation.value || !selectedPlace.value) {
    return
  }

  const start = `${userLocation.value[1]},${userLocation.value[0]}`
  const end = `${selectedPlace.value.lon},${selectedPlace.value.lat}`
  routeMessage.value = 'Finding a route...'

  try {
    const routeUrl = `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`
    const response = await fetch(routeUrl)
    const data = await response.json()
    const route = data.routes && data.routes[0]

    if (!route) {
      routeMessage.value = 'A route could not be found for this place.'
      return
    }

    if (routeLine) {
      map.removeLayer(routeLine)
    }

    const routePoints = route.geometry.coordinates.map((point) => [point[1], point[0]])
    routeLine = L.polyline(routePoints, { color: '#0d6efd', weight: 5 }).addTo(map)
    map.fitBounds(routeLine.getBounds(), { padding: [30, 30] })

    const distance = (route.distance / 1000).toFixed(1)
    const minutes = Math.round(route.duration / 60)
    routeMessage.value = `Route found. Distance ${distance} km, estimated driving time ${minutes} minutes.`
    mapMessage.value = routeMessage.value
  } catch {
    routeMessage.value = 'The route service is not available right now. Please try again.'
    mapMessage.value = routeMessage.value
  }
}
</script>

<style scoped>
.service-map {
  min-height: 430px;
  border: 1px solid #6c757d;
}

@media (max-width: 576px) {
  .service-map {
    min-height: 360px;
  }
}
</style>
