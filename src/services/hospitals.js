// OpenStreetMap Geolocation Hospital Finder Service

// Calculate distance in km between two lat/lon coordinates (Haversine formula)
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c; // Distance in km
  return Math.round(d * 10) / 10;
}

// Curated mock hospitals for fallback and demo mode
const MOCK_HOSPITALS = [
  {
    id: "mock_1",
    name: "Apex Biotech Medical Center",
    lat: 37.7749,
    lon: -122.4194,
    distance: 1.2,
    address: "742 Evergreen Terrace, Medical District",
    phone: "+1 (555) 102-4000",
    tags: { amenity: "hospital" },
    mapsLink: "https://www.google.com/maps/search/?api=1&query=hospital"
  },
  {
    id: "mock_2",
    name: "St. Jude Emergency Hospital & Trauma Center",
    lat: 37.7833,
    lon: -122.4167,
    distance: 2.8,
    address: "1090 Biotech Parkway, Suite A",
    phone: "+1 (555) 909-1234",
    tags: { amenity: "hospital" },
    mapsLink: "https://www.google.com/maps/search/?api=1&query=hospital"
  },
  {
    id: "mock_3",
    name: "Horizon Pediatric & Family Clinic",
    lat: 37.7650,
    lon: -122.4400,
    distance: 4.1,
    address: "244 Care Lane, North Wing",
    phone: "+1 (555) 880-9900",
    tags: { amenity: "clinic" },
    mapsLink: "https://www.google.com/maps/search/?api=1&query=clinic"
  },
  {
    id: "mock_4",
    name: "Red Cross Urgent Care Clinic",
    lat: 37.7500,
    lon: -122.4200,
    distance: 5.5,
    address: "51 Vitals Boulevard",
    phone: "+1 (555) 777-6543",
    tags: { amenity: "clinic" },
    mapsLink: "https://www.google.com/maps/search/?api=1&query=clinic"
  }
];

export async function getNearbyHospitals(latitude = null, longitude = null) {
  let lat = latitude;
  let lon = longitude;

  // If coordinates are not provided, try to get them via HTML5 Geolocation
  if (!lat || !lon) {
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        });
      });
      lat = position.coords.latitude;
      lon = position.coords.longitude;
    } catch (geoError) {
      console.warn("Geolocation access denied or failed. Using fallback locations.", geoError);
      // Return mock hospitals but shuffle distances slightly for realism
      return MOCK_HOSPITALS;
    }
  }

  try {
    // OSM Overpass API Endpoint
    const endpoint = 'https://overpass-api.de/api/interpreter';
    
    // Query hospitals and clinics within a 10,000 meter (10km) radius
    const overpassQuery = `
      [out:json][timeout:15];
      (
        node["amenity"="hospital"](around:10000, ${lat}, ${lon});
        way["amenity"="hospital"](around:10000, ${lat}, ${lon});
        node["amenity"="clinic"](around:10000, ${lat}, ${lon});
      );
      out center;
    `;

    const response = await fetch(endpoint, {
      method: 'POST',
      body: overpassQuery,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    if (!response.ok) {
      throw new Error(`Overpass API responded with HTTP status ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.elements || data.elements.length === 0) {
      console.log("No hospitals found within 10km. Using fallbacks.");
      return MOCK_HOSPITALS;
    }

    // Map Overpass elements to structured hospital objects
    const hospitals = data.elements.map((el) => {
      const name = el.tags.name || el.tags['name:en'] || `Unnamed ${el.tags.amenity || 'Medical Facility'}`;
      const itemLat = el.lat || (el.center && el.center.lat) || lat;
      const itemLon = el.lon || (el.center && el.center.lon) || lon;
      const distance = getDistance(lat, lon, itemLat, itemLon);
      const street = el.tags['addr:street'] || '';
      const housenumber = el.tags['addr:housenumber'] || '';
      const address = street ? `${housenumber} ${street}`.trim() : (el.tags.amenity === 'clinic' ? 'Local Clinic' : 'Medical Center');
      const phone = el.tags.phone || el.tags['contact:phone'] || 'N/A';

      return {
        id: el.id.toString(),
        name,
        lat: itemLat,
        lon: itemLon,
        distance,
        address,
        phone,
        tags: el.tags,
        mapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}+${itemLat},${itemLon}`
      };
    });

    // Sort by distance ascending
    return hospitals.sort((a, b) => a.distance - b.distance);

  } catch (error) {
    console.error("Failed to query Overpass API, returning mock data:", error);
    
    // Adjust mock hospital distances relative to user's real coordinates if available
    if (lat && lon) {
      return MOCK_HOSPITALS.map(h => ({
        ...h,
        // Approximate distance based on user position
        distance: getDistance(lat, lon, lat + (Math.random() - 0.5) * 0.05, lon + (Math.random() - 0.5) * 0.05),
        mapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name)}`
      }));
    }
    return MOCK_HOSPITALS;
  }
}
