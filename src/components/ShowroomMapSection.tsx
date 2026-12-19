/// <reference types="google.maps" />
import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  PhoneCall,
  Route as RouteIcon,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { SHOWROOM_HOURS, buildWhatsAppUrl, formatTelHref } from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { ContactConfig, Language, SiteSettings } from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ShowroomMapSectionProps {
  contact: ContactConfig;
  siteSettings?: SiteSettings;
  language: Language;
}

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface ResolvedPlaceInfo {
  location: LatLngLiteral;
  formattedAddress: string;
}

const ORIGIN_TOWNS = [
  'Trincomalee, Sri Lanka',
  'Kinniya, Sri Lanka',
  'Seruwila, Sri Lanka',
  'Habarana, Sri Lanka',
  'Polonnaruwa, Sri Lanka',
  'Dambulla, Sri Lanka',
];

const FALLBACK_TOWN_ROUTES: Record<string, { distanceKm: string; durationMins: string }> = {
  'Trincomalee, Sri Lanka': { distanceKm: '42.0', durationMins: '50' },
  'Kinniya, Sri Lanka': { distanceKm: '32.5', durationMins: '40' },
  'Seruwila, Sri Lanka': { distanceKm: '28.0', durationMins: '35' },
  'Habarana, Sri Lanka': { distanceKm: '48.0', durationMins: '55' },
  'Polonnaruwa, Sri Lanka': { distanceKm: '66.0', durationMins: '75' },
  'Dambulla, Sri Lanka': { distanceKm: '72.0', durationMins: '80' },
};

let cachedKantalePlace: ResolvedPlaceInfo | null = null;
let inFlightKantalePromise: Promise<ResolvedPlaceInfo> | null = null;

function isMapsQuotaError(err: unknown): boolean {
  const msg = String(err ?? '').toUpperCase();
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OVER_QUOTA') ||
    msg.includes('QUOTA') ||
    msg.includes('429')
  );
}

function ShowroomMapCanvas({
  contact,
  language,
  originTown,
  routeRequestNonce,
  onRouteSummary,
  onRouteError,
  onRouteLoading,
  onLocationResolved,
}: {
  contact: ContactConfig;
  language: Language;
  originTown: string;
  routeRequestNonce: number;
  onRouteSummary: (summary: { distanceKm: string; durationMins: string; originLabel: string } | null) => void;
  onRouteError: (msg: string | null) => void;
  onRouteLoading: (loading: boolean) => void;
  onLocationResolved: (info: ResolvedPlaceInfo) => void;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [showroomPlace, setShowroomPlace] = useState<ResolvedPlaceInfo | null>(cachedKantalePlace);
  const [infoOpen, setInfoOpen] = useState(true);
  const [mapLoadError, setMapLoadError] = useState<string | null>(null);

  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const lastRouteNonceRef = useRef<number>(0);

  useEffect(() => {
    if (cachedKantalePlace) {
      setShowroomPlace(cachedKantalePlace);
      onLocationResolved(cachedKantalePlace);
      return;
    }
    if (!placesLib) return;

    let cancelled = false;

    const loadKantale = async (): Promise<ResolvedPlaceInfo> => {
      if (inFlightKantalePromise) {
        return inFlightKantalePromise;
      }
      const req = placesLib.Place.searchByText({
        textQuery: 'Kantale, Trincomalee District, Sri Lanka',
        fields: ['location', 'formattedAddress'],
      })
        .then((res) => {
          const first = res.places?.[0];
          if (!first?.location) {
            throw new Error('Could not resolve Kantale showroom location.');
          }
          const resolved: ResolvedPlaceInfo = {
            location: {
              lat: first.location.lat(),
              lng: first.location.lng(),
            },
            formattedAddress: first.formattedAddress || SHOWROOM_HOURS.address,
          };
          cachedKantalePlace = resolved;
          return resolved;
        })
        .finally(() => {
          inFlightKantalePromise = null;
        });
      inFlightKantalePromise = req;
      return req;
    };

    void loadKantale()
      .then((resolved) => {
        if (cancelled) return;
        setShowroomPlace(resolved);
        onLocationResolved(resolved);
      })
      .catch((err) => {
        if (isMapsQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (cancelled) return;
        setMapLoadError(
          language === 'si'
            ? 'සිතියමේ ස්ථානය පූරණය කිරීමට නොහැකි විය. කරුණාකර Google Maps බොත්තම භාවිතා කරන්න.'
            : 'Unable to load interactive map coordinates. Please use the Open in Google Maps link.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, language, onLocationResolved]);

  useEffect(() => {
    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (routeRequestNonce === 0 || routeRequestNonce === lastRouteNonceRef.current) return;
    if (!map || !placesLib || !routesLib || !showroomPlace) return;

    lastRouteNonceRef.current = routeRequestNonce;
    let cancelled = false;

    const runRoute = async () => {
      onRouteLoading(true);
      onRouteError(null);
      try {
        const originSearch = await placesLib.Place.searchByText({
          textQuery: originTown,
          fields: ['location', 'displayName'],
        });
        const originPlace = originSearch.places?.[0];
        if (!originPlace?.location) {
          throw new Error('Selected town location not found.');
        }

        const originCoords: LatLngLiteral = {
          lat: originPlace.location.lat(),
          lng: originPlace.location.lng(),
        };

        const routeResponse = await routesLib.Route.computeRoutes({
          origin: originCoords,
          destination: showroomPlace.location,
          travelMode: 'DRIVING',
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
        });

        if (cancelled) return;
        const primaryRoute = routeResponse.routes?.[0];
        if (!primaryRoute) {
          throw new Error('No driving route returned.');
        }

        if (polylineRef.current) {
          polylineRef.current.setMap(null);
        }

        if (mapsLib && primaryRoute.path && primaryRoute.path.length > 0) {
          const line = new mapsLib.Polyline({
            path: primaryRoute.path,
            geodesic: true,
            strokeColor: '#0052cc',
            strokeOpacity: 0.9,
            strokeWeight: 5,
            map,
          });
          polylineRef.current = line;
        }

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        const km =
          typeof primaryRoute.distanceMeters === 'number'
            ? (primaryRoute.distanceMeters / 1000).toFixed(1)
            : '—';
        const mins =
          typeof primaryRoute.durationMillis === 'number'
            ? String(Math.max(1, Math.round(primaryRoute.durationMillis / 60000)))
            : '—';

        onRouteSummary({
          distanceKm: km,
          durationMins: mins,
          originLabel: originPlace.displayName || originTown.replace(', Sri Lanka', ''),
        });
      } catch (err) {
        if (isMapsQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (cancelled) return;
        onRouteSummary(null);
        onRouteError(
          language === 'si'
            ? 'මාර්ග දත්ත ලබාගැනීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.'
            : 'Unable to calculate route right now. Please try the Google Maps directions link.',
        );
      } finally {
        if (!cancelled) {
          onRouteLoading(false);
        }
      }
    };

    void runRoute();

    return () => {
      cancelled = true;
    };
  }, [
    routeRequestNonce,
    originTown,
    map,
    mapsLib,
    placesLib,
    routesLib,
    showroomPlace,
    language,
    onRouteSummary,
    onRouteError,
    onRouteLoading,
  ]);

  if (mapLoadError) {
    return (
      <div className="h-[360px] lg:h-[420px] w-full bg-[#f3f7fc] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#0052cc] mb-2" />
        <p className="text-sm font-bold text-[#0b2545]">{SHOWROOM_HOURS.address}</p>
        <p className="text-xs text-[#47688c] mt-1 max-w-sm">{mapLoadError}</p>
      </div>
    );
  }

  if (!showroomPlace) {
    return (
      <div className="h-[360px] lg:h-[420px] w-full bg-[#f3f7fc] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-[#0052cc] animate-spin" />
        <span className="text-xs font-bold text-[#47688c]">
          {language === 'si' ? 'කන්තලේ සිතියම පූරණය වෙමින්...' : 'Loading Kantale showroom map...'}
        </span>
      </div>
    );
  }

  return (
    <div className="h-[360px] lg:h-[420px] w-full">
      <Map
        defaultCenter={showroomPlace.location}
        defaultZoom={14}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          ref={markerRef}
          position={showroomPlace.location}
          onClick={() => setInfoOpen((prev) => !prev)}
          title="THARANGA TVS MOTORS · Kantale"
        >
          <Pin background="#0052cc" borderColor="#071f47" glyphColor="#ffffff" scale={1.2} />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={260}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-[#0b2545]">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#0052cc]">
                THARANGA TVS MOTORS
              </p>
              <p className="text-xs text-[#33557a] mt-1">{SHOWROOM_HOURS.address}</p>
              <p className="text-[11px] font-bold text-[#0b2545] mt-1.5 tabular-nums">
                {contact.p1}
              </p>
            </div>
          </InfoWindow>
        )}
      </Map>
    </div>
  );
}

export const ShowroomMapSection: React.FC<ShowroomMapSectionProps> = ({
  contact,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
  const t = TRANSLATIONS[language].map;
  const mapCfg = siteSettings.mapSection;
  const brandCfg = siteSettings.brand;
  const addressText = language === 'si' ? brandCfg.addressSi : brandCfg.addressEn;
  const weekdaysText = language === 'si' ? brandCfg.weekdaysSi : brandCfg.weekdaysEn;
  const sundayText = language === 'si' ? brandCfg.sundaySi : brandCfg.sundayEn;
  const mapQuery = mapCfg.mapQuery || 'Tharanga TVS Motors, Kantale, Trincomalee, Sri Lanka';

  const [selectedOrigin, setSelectedOrigin] = useState(ORIGIN_TOWNS[0]);
  const [routeRequestNonce, setRouteRequestNonce] = useState(0);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<{
    distanceKm: string;
    durationMins: string;
    originLabel: string;
  } | null>(null);
  const [resolvedLocation, setResolvedLocation] = useState<ResolvedPlaceInfo | null>(
    cachedKantalePlace,
  );

  const directionsHref = resolvedLocation
    ? `https://www.google.com/maps/dir/?api=1&destination=${resolvedLocation.location.lat},${resolvedLocation.location.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  const originDirectionsHref = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    selectedOrigin,
  )}&destination=${encodeURIComponent(mapQuery)}`;

  const handleCheckRouteClick = () => {
    if (apiKey) {
      setRouteRequestNonce((n) => n + 1);
      return;
    }
    const fallback = FALLBACK_TOWN_ROUTES[selectedOrigin];
    setRouteError(null);
    setRouteSummary({
      distanceKm: fallback?.distanceKm || '40.0',
      durationMins: fallback?.durationMins || '45',
      originLabel: selectedOrigin.replace(', Sri Lanka', ''),
    });
  };

  return (
    <section id="showroom-map" className="py-14 lg:py-16 bg-[#f3f7fc] border-t border-blue-100">
      <div className="max-w-[1280px] w-[92%] mx-auto">
        <ScrollReveal direction="up">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-blue-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Left Info & Route Checker */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#0052cc] uppercase">
                  {language === 'si' ? mapCfg.kickerSi : mapCfg.kickerEn}
                </p>
                <h2 className="font-sans text-2xl sm:text-3xl font-bold text-[#0b2545] mt-2">
                  {language === 'si' ? mapCfg.titleSi : mapCfg.titleEn}
                </h2>
                <p className="text-sm text-[#3b5b80] leading-relaxed mt-2.5">
                  {language === 'si' ? mapCfg.subtitleSi : mapCfg.subtitleEn}
                </p>

                <div className="mt-6 space-y-3 bg-[#f3f7fc] border border-blue-100 rounded-xl p-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#0052cc] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#0b2545] block">{brandCfg.fullName}</span>
                      <span className="text-[#47688c]">{addressText}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#0052cc] shrink-0 mt-0.5" />
                    <div className="text-[#33557a]">
                      <span className="block">{weekdaysText}</span>
                      <span className="block">{sundayText}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <PhoneCall className="w-4 h-4 text-[#0052cc] shrink-0" />
                    <a
                      href={formatTelHref(contact.p1)}
                      className="font-bold text-[#0052cc] hover:underline tabular-nums"
                    >
                      {contact.p1}
                    </a>
                  </div>
                </div>

                {/* Driving Route Estimator */}
                <div className="mt-5 pt-5 border-t border-blue-100">
                  <label
                    htmlFor="route-origin-select"
                    className="block text-xs font-bold text-[#0b2545] mb-2"
                  >
                    {t.routeLabel}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      id="route-origin-select"
                      value={selectedOrigin}
                      onChange={(e) => setSelectedOrigin(e.target.value)}
                      className="flex-1 h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs font-semibold text-[#0b2545]"
                    >
                      {ORIGIN_TOWNS.map((town) => (
                        <option key={town} value={town}>
                          {town.replace(', Sri Lanka', '')}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleCheckRouteClick}
                      disabled={routeLoading}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-4 h-10 text-xs font-bold rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      {routeLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RouteIcon className="w-3.5 h-3.5" />
                      )}
                      {t.checkRouteBtn}
                    </button>
                  </div>

                  {routeSummary && (
                    <div className="mt-3 bg-[#eff6ff] border border-blue-200 rounded-lg px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#0b2545]">
                        {routeSummary.originLabel} → Kantale
                      </span>
                      <span className="font-extrabold text-[#0052cc] tabular-nums">
                        {routeSummary.distanceKm} km · ~{routeSummary.durationMins} mins
                      </span>
                    </div>
                  )}

                  {!apiKey && routeSummary && (
                    <a
                      href={originDirectionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0052cc] hover:underline"
                    >
                      {language === 'si'
                        ? `${routeSummary.originLabel} සිට Google Maps මාර්ගය බලන්න`
                        : `Open turn-by-turn directions from ${routeSummary.originLabel}`}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  {routeError && (
                    <p className="mt-2 text-xs text-[#003d99] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                      {routeError}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-blue-100 flex flex-wrap items-center gap-2.5">
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#0b2545] hover:bg-[#0052cc] text-white px-5 py-3 text-xs font-bold rounded-full transition-all hover:-translate-y-0.5 max-w-full sm:whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.directionsBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
                <a
                  href={buildWhatsAppUrl(
                    contact.wa,
                    'Hello THARANGA TVS MOTORS, could you please share directions / availability at your Kantale showroom?',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-5 py-3 text-xs font-bold rounded-full shadow-[0_6px_18px_rgba(37,211,102,0.28)] transition-all hover:-translate-y-0.5 max-w-full sm:whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>{language === 'si' ? 'WhatsApp සමඟ කතා කරන්න' : 'WhatsApp Showroom'}</span>
                </a>
              </div>
            </div>

            {/* Right Interactive Google Map */}
            <div className="lg:col-span-7 bg-[#f3f7fc] border-t lg:border-t-0 lg:border-l border-blue-100 min-h-[280px] sm:min-h-[360px] lg:min-h-[440px]">
              {apiKey ? (
                <APIProvider
                  apiKey={apiKey}
                  language={language === 'si' ? 'si' : 'en'}
                  region="LK"
                >
                  <ShowroomMapCanvas
                    contact={contact}
                    language={language}
                    originTown={selectedOrigin}
                    routeRequestNonce={routeRequestNonce}
                    onRouteSummary={setRouteSummary}
                    onRouteError={setRouteError}
                    onRouteLoading={setRouteLoading}
                    onLocationResolved={setResolvedLocation}
                  />
                </APIProvider>
              ) : (
                <div className="h-[360px] lg:h-full min-h-[420px] w-full relative bg-[#e8eff8]">
                  <iframe
                    title={`${brandCfg.fullName} Location Map`}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(
                      mapQuery,
                    )}&hl=${language === 'si' ? 'si' : 'en'}&z=15&output=embed`}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
