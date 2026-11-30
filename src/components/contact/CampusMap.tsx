import { useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { Crosshair, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { ACADEMY } from '../../data/academy';

const EXACT_CAMPUS_POSITION = {
  lat: ACADEMY.address.coordinates.lat,
  lng: ACADEMY.address.coordinates.lng,
};

function CampusLocationMarker({
  recenterSignal,
}: {
  recenterSignal: number;
}) {
  const map = useMap();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  useEffect(() => {
    if (!map || recenterSignal === 0) return;
    map.panTo(EXACT_CAMPUS_POSITION);
    map.setZoom(17);
    setInfoOpen(true);
  }, [map, recenterSignal]);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={EXACT_CAMPUS_POSITION}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={`${ACADEMY.name} (${EXACT_CAMPUS_POSITION.lat.toFixed(6)}, ${EXACT_CAMPUS_POSITION.lng.toFixed(6)})`}
      >
        <Pin
          background="#C6A45B"
          borderColor="#071A33"
          glyphColor="#071A33"
          scale={1.25}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={285}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1.5 text-[#071A33]">
            <p className="font-serif text-sm font-bold tracking-wide text-[#071A33]">
              {ACADEMY.name}
            </p>
            <p className="mt-1 text-xs text-slate-700 leading-relaxed">
              Palli Junction, {ACADEMY.address.short}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-600 tabular-nums">
              {EXACT_CAMPUS_POSITION.lat.toFixed(6)}° N,{' '}
              {EXACT_CAMPUS_POSITION.lng.toFixed(6)}° E
            </p>
            <p className="mt-1 text-xs font-medium text-slate-800 tabular-nums">
              Admissions: {ACADEMY.phone.display}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <a
                href={ACADEMY.address.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#183B5B] underline"
              >
                <span>Get Directions</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={ACADEMY.address.mapsPinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A6214] underline"
              >
                <span>Open in Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function CampusMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [recenterCount, setRecenterCount] = useState(0);

  if (!apiKey) {
    return (
      <div className="flex h-[380px] flex-col items-center justify-center rounded-sm border border-[#C6A45B]/30 bg-[#0B203D] p-8 text-center">
        <MapPin className="h-8 w-8 text-[#C6A45B]" />
        <h3 className="mt-3 font-serif text-2xl font-semibold text-white">
          {ACADEMY.name}
        </h3>
        <p className="mt-2 max-w-md text-sm text-[#F5F6F8]/80">
          Palli Junction, {ACADEMY.address.full}
        </p>
        <p className="mt-1 text-xs text-[#E5CD96]/85 tabular-nums">
          {EXACT_CAMPUS_POSITION.lat.toFixed(7)}, {EXACT_CAMPUS_POSITION.lng.toFixed(7)}
        </p>
        <a
          href={ACADEMY.address.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-sm bg-[#C6A45B] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#071A33]"
        >
          <span>Get Directions on Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-[420px] lg:h-[470px] w-full overflow-hidden rounded-sm border border-[#C6A45B]/45 bg-[#051428] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.75)]">
        <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="IN">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={EXACT_CAMPUS_POSITION}
            defaultZoom={17}
            mapTypeControl={true}
            streetViewControl={true}
            fullscreenControl={true}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="h-full w-full"
          >
            <CampusLocationMarker recenterSignal={recenterCount} />
          </GoogleMap>
        </APIProvider>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#F5F6F8]/75">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            Exact Campus Pin: Palli Junction, {ACADEMY.address.short}
          </span>
          <span className="text-[#E5CD96]/80 tabular-nums">
            ({EXACT_CAMPUS_POSITION.lat.toFixed(6)}° N,{' '}
            {EXACT_CAMPUS_POSITION.lng.toFixed(6)}° E)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setRecenterCount((c) => c + 1)}
            className="inline-flex items-center gap-1.5 font-medium text-[#F5F6F8]/80 hover:text-[#E5CD96] transition-colors cursor-pointer"
          >
            <Crosshair className="h-3.5 w-3.5 text-[#C6A45B]" />
            <span>Re-center Pin</span>
          </button>

          <a
            href={ACADEMY.address.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-[#E5CD96] hover:text-white transition-colors"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Get Directions</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
