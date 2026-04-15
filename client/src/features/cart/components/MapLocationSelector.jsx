import { useState, useEffect, useRef, useCallback } from "react";
import { X, MapPin, Navigation, Search, Loader2 } from "lucide-react";

// Map
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Context
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// ─── Fly-to helper component (re-centers map when position changes) ───────────
function FlyToLocation({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, { animate: true, duration: 1.2 });
    }
  }, [position, map]);
  return null;
}

// ─── Click-on-map marker ──────────────────────────────────────────────────────
function LocationMarker({ position, onPickLocation }) {
  useMapEvents({
    click(e) {
      onPickLocation(e.latlng.lat, e.latlng.lng);
    },
  });
  return position ? <Marker position={position} /> : null;
}

// ─── Reverse geocode helper ───────────────────────────────────────────────────
const reverseGeocode = async (lat, lng) => {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
    { headers: { "Accept-Language": "en" } },
  );
  const data = await res.json();
  return data.display_name || "Unknown location";
};

// ─── Forward geocode (search) helper ─────────────────────────────────────────
const searchPlaces = async (query) => {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
    { headers: { "Accept-Language": "en" } },
  );
  return res.json();
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function MapLocationSelector({ onSelect, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // Cairo default
  const [position, setPosition] = useState([30.0444, 31.2357]);
  const [address, setAddress] = useState("");

  // Loading states
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [isGettingGPS, setIsGettingGPS] = useState(false);

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchDebounceRef = useRef(null);
  const searchInputRef = useRef(null);

  // ── Pick a position from map click ─────────────────────────────────────────
  const handlePickLocation = useCallback(async (lat, lng) => {
    setPosition([lat, lng]);
    setIsReverseGeocoding(true);
    setSearchQuery("");
    setShowResults(false);
    try {
      const addr = await reverseGeocode(lat, lng);
      setAddress(addr);
    } catch {
      setAddress("Unknown location");
    } finally {
      setIsReverseGeocoding(false);
    }
  }, []);

  // ── GPS: Get current location ───────────────────────────────────────────────
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert(t("geolocationNotSupported") || "Geolocation not supported");
      return;
    }
    setIsGettingGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setPosition([latitude, longitude]);
        setIsReverseGeocoding(true);
        try {
          const addr = await reverseGeocode(latitude, longitude);
          setAddress(addr);
          setSearchQuery("");
          setShowResults(false);
        } catch {
          setAddress("Unknown location");
        } finally {
          setIsReverseGeocoding(false);
          setIsGettingGPS(false);
        }
      },
      () => {
        setIsGettingGPS(false);
        alert(
          t("locationPermissionDenied") ||
            "Location permission denied. Please allow location access.",
        );
      },
      { timeout: 10000 },
    );
  };

  // ── Debounced search ────────────────────────────────────────────────────────
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    // Clear previous timer
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    if (val.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    // Debounce: fire after 600ms of no typing
    searchDebounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      setShowResults(true);
      try {
        const results = await searchPlaces(val);
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 600);
  };

  // ── Pick a search result ────────────────────────────────────────────────────
  const handleSelectSearchResult = async (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setPosition([lat, lng]);
    setAddress(result.display_name);
    setSearchQuery(result.display_name);
    setShowResults(false);
    setSearchResults([]);
  };

  // ── Close dropdown on outside click ────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target)
      ) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Confirm ─────────────────────────────────────────────────────────────────
  const handleConfirm = () => {
    if (position && address) {
      onSelect({ lat: position[0], lng: position[1], address });
    }
  };

  const isLoading = isLoadingLocation || isReverseGeocoding || isGettingGPS;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
      <div
        className="w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: theme.colors.surface, maxHeight: "90vh" }}
      >
        {/* ── Header ── */}
        <div
          className="p-4 flex items-center justify-between flex-shrink-0"
          style={{ backgroundColor: theme.colors.primary, color: "white" }}
        >
          <div className="flex items-center gap-2">
            <MapPin size={22} />
            <h2 className="text-lg font-bold">
              {t("selectDeliveryLocation") || "Select Delivery Location"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-all"
          >
            <X size={22} />
          </button>
        </div>

        {/* ── Search Bar + GPS Button ── */}
        <div
          className="p-3 flex gap-2 flex-shrink-0"
          style={{ borderBottom: `1px solid ${theme.colors.border}` }}
        >
          {/* Search */}
          <div className="flex-1 relative" ref={searchInputRef}>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: theme.colors.textMuted }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder={t("searchLocation") || "Search for a location..."}
                className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  backgroundColor: theme.colors.background,
                  border: `1px solid ${theme.colors.border}`,
                  color: theme.colors.text,
                }}
                onFocus={() => searchResults.length > 0 && setShowResults(true)}
              />
              {isSearching && (
                <Loader2
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin"
                  style={{ color: theme.colors.primary }}
                />
              )}
            </div>

            {/* Search Results Dropdown */}
            {showResults && searchResults.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 mt-1 rounded-lg shadow-xl overflow-hidden z-[1000]"
                style={{
                  backgroundColor: theme.colors.surface,
                  border: `1px solid ${theme.colors.border}`,
                  maxHeight: "220px",
                  overflowY: "auto",
                }}
              >
                {searchResults.map((result, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectSearchResult(result)}
                    className="w-full text-left px-4 py-2.5 flex items-start gap-2 transition-all text-sm"
                    style={{ color: theme.colors.text }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.background;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <MapPin
                      size={14}
                      className="flex-shrink-0 mt-0.5"
                      style={{ color: theme.colors.primary }}
                    />
                    <span className="line-clamp-2">{result.display_name}</span>
                  </button>
                ))}
              </div>
            )}

            {showResults &&
              !isSearching &&
              searchResults.length === 0 &&
              searchQuery.length >= 2 && (
                <div
                  className="absolute top-full left-0 right-0 mt-1 rounded-lg shadow-xl z-[1000] px-4 py-3 text-sm"
                  style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.textMuted,
                  }}
                >
                  {t("No results found") || "No results found"}
                </div>
              )}
          </div>

          {/* GPS Button */}
          <button
            onClick={handleGetCurrentLocation}
            disabled={isGettingGPS}
            title={t("Use my current location") || "Use my current location"}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm flex-shrink-0 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              backgroundColor: theme.colors.primary,
              color: "white",
            }}
            onMouseEnter={(e) => {
              if (!isGettingGPS)
                e.currentTarget.style.backgroundColor =
                  theme.colors.primaryHover;
            }}
            onMouseLeave={(e) => {
              if (!isGettingGPS)
                e.currentTarget.style.backgroundColor = theme.colors.primary;
            }}
          >
            {isGettingGPS ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Navigation size={16} />
            )}
            <span className="hidden sm:inline">
              {isGettingGPS
                ? t("Locating...") || "Locating..."
                : t("My Location") || "My Location"}
            </span>
          </button>
        </div>

        {/* ── Map ── */}
        <div className="relative flex-1" style={{ minHeight: "320px" }}>
          <MapContainer
            center={position}
            zoom={13}
            style={{ height: "100%", width: "100%", minHeight: "320px" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FlyToLocation position={position} />
            <LocationMarker
              position={position}
              onPickLocation={handlePickLocation}
            />
          </MapContainer>

          {/* Reverse geocoding overlay */}
          {(isReverseGeocoding || isGettingGPS) && (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ backgroundColor: "rgba(0,0,0,0.35)", zIndex: 999 }}
            >
              <div
                className="flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg"
                style={{ backgroundColor: theme.colors.surface }}
              >
                <Loader2
                  size={18}
                  className="animate-spin"
                  style={{ color: theme.colors.primary }}
                />
                <span
                  className="text-sm font-medium"
                  style={{ color: theme.colors.text }}
                >
                  {isGettingGPS
                    ? t("Getting your location...") ||
                      "Getting your location..."
                    : t("Loading address...") || "Loading address..."}
                </span>
              </div>
            </div>
          )}

          {/* Click hint */}
          {!address && !isLoading && (
            <div
              className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-medium shadow pointer-events-none"
              style={{
                backgroundColor: theme.colors.surface,
                color: theme.colors.textSecondary,
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              {t("Click on the map to select a location") ||
                "Click on the map to select a location"}
            </div>
          )}
        </div>

        {/* ── Selected Address + Actions ── */}
        <div
          className="p-4 flex-shrink-0"
          style={{ borderTop: `1px solid ${theme.colors.border}` }}
        >
          {/* Address */}
          <div className="flex items-start gap-3 mb-4">
            <MapPin
              size={18}
              className="flex-shrink-0 mt-0.5"
              style={{ color: theme.colors.primary }}
            />
            <div className="flex-1 min-w-0">
              <p
                className="text-xs font-medium mb-0.5"
                style={{ color: theme.colors.textMuted }}
              >
                {t("Selected Address") || "Selected Address"}
              </p>
              <p
                className="text-sm leading-relaxed break-words"
                style={{
                  color: address ? theme.colors.text : theme.colors.textMuted,
                }}
              >
                {isReverseGeocoding
                  ? t("Loading address...") || "Loading address..."
                  : address ||
                    t("Click on the map to select a location") ||
                    "Click on the map to select a location"}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-lg font-medium text-sm transition-all"
              style={{
                backgroundColor: theme.colors.background,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  theme.colors.surfaceHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = theme.colors.background;
              }}
            >
              {t("Cancel") || "Cancel"}
            </button>

            <button
              onClick={handleConfirm}
              disabled={!address || isLoading}
              className="flex-1 py-2.5 px-4 rounded-lg font-medium text-sm text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: theme.colors.primary }}
              onMouseEnter={(e) => {
                if (address && !isLoading)
                  e.currentTarget.style.backgroundColor =
                    theme.colors.primaryHover;
              }}
              onMouseLeave={(e) => {
                if (address && !isLoading)
                  e.currentTarget.style.backgroundColor = theme.colors.primary;
              }}
            >
              {t("Confirm Location") || "Confirm Location"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
