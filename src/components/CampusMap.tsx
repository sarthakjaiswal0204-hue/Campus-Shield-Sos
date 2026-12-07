import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Incident, GeoCoordinates } from '../types';
import { CAMPUS_CENTER, CAMPUS_LOCATIONS } from '../types';
import { useTheme } from '../context/ThemeContext';
import { MapPin, Navigation } from 'lucide-react';

interface CampusMapProps {
  // Incidents to display on the map (for Security Dashboard)
  incidents?: Incident[];
  selectedIncident?: Incident | null;
  onSelectIncident?: (incident: Incident) => void;

  // Selection mode (for Student SOS reporting)
  isSelectable?: boolean;
  selectedCoordinates?: GeoCoordinates | null;
  onSelectLocation?: (locationLabel: string, coords: GeoCoordinates) => void;

  height?: string;
  className?: string;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  incidents = [],
  selectedIncident,
  onSelectIncident,
  isSelectable = false,
  selectedCoordinates,
  onSelectLocation,
  height = '380px',
  className = '',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const { isDark } = useTheme();

  // Helper to create custom divIcon
  const createCampusBuildingIcon = (label: string, isHighlighted: boolean) => {
    return L.divIcon({
      className: 'custom-campus-pin',
      html: `
        <div style="display:flex; flex-direction:column; align-items:center; transform: translate(-50%, -100%); pointer-events:auto;">
          <div style="
            background: ${isHighlighted ? '#f43f5e' : isDark ? '#1e293b' : '#ffffff'};
            color: ${isHighlighted ? '#ffffff' : isDark ? '#cbd5e1' : '#334155'};
            border: 2px solid ${isHighlighted ? '#e11d48' : isDark ? '#475569' : '#cbd5e1'};
            border-radius: 9999px;
            padding: 2px 8px;
            font-size: 10px;
            font-weight: 700;
            white-space: nowrap;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
            margin-bottom: 2px;
          ">
            ${label}
          </div>
          <div style="
            width: 14px;
            height: 14px;
            background: ${isHighlighted ? '#e11d48' : '#3b82f6'};
            border: 2px solid #ffffff;
            border-radius: 50%;
            box-shadow: 0 0 10px ${isHighlighted ? 'rgba(225,29,72,0.8)' : 'rgba(59,130,246,0.6)'};
          "></div>
        </div>
      `,
      iconSize: [0, 0],
    });
  };

  const createIncidentMarkerIcon = (incident: Incident, isSelected: boolean) => {
    let pinColor = '#f59e0b'; // Amber for Reported
    let pulseHtml = '';

    if (incident.status === 'Resolved') {
      pinColor = '#10b981'; // Emerald
    } else if (incident.status === 'In Progress') {
      pinColor = '#3b82f6'; // Blue
    } else if (incident.status === 'Reported') {
      pinColor = '#ef4444'; // Red
      pulseHtml = `<div style="
        position: absolute;
        top: -6px;
        left: -6px;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(239, 68, 68, 0.4);
        animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
      "></div>`;
    }

    return L.divIcon({
      className: 'custom-incident-pin',
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%); cursor: pointer;">
          ${pulseHtml}
          <div style="
            width: ${isSelected ? '28px' : '24px'};
            height: ${isSelected ? '28px' : '24px'};
            border-radius: 50%;
            background: ${pinColor};
            border: 3px solid #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 10px 15px -3px rgba(0,0,0,0.4);
            transition: transform 0.2s;
            transform: ${isSelected ? 'scale(1.15)' : 'scale(1)'};
          ">
            <svg style="width: 12px; height: 12px; color: white;" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
          </div>
          <div style="
            margin-top: 3px;
            background: rgba(15, 23, 42, 0.9);
            color: #ffffff;
            border-radius: 6px;
            padding: 1px 6px;
            font-size: 9px;
            font-weight: 800;
            font-family: monospace;
            border: 1px solid rgba(255,255,255,0.2);
            white-space: nowrap;
          ">
            ${incident.id}
          </div>
        </div>
      `,
      iconSize: [0, 0],
    });
  };

  const createSelectionPinIcon = () => {
    return L.divIcon({
      className: 'custom-selected-pin',
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
          <div style="
            position: absolute;
            top: -8px;
            left: -8px;
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: rgba(225, 29, 72, 0.35);
            animation: ping 1.2s infinite;
          "></div>
          <div style="
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: #e11d48;
            border: 3px solid #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(225, 29, 72, 0.7);
          ">
            <svg style="width: 14px; height: 14px; color: white;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div style="
            margin-top: 4px;
            background: #e11d48;
            color: #ffffff;
            border-radius: 6px;
            padding: 2px 8px;
            font-size: 10px;
            font-weight: 700;
            white-space: nowrap;
            box-shadow: 0 2px 5px rgba(0,0,0,0.3);
          ">
            EMERGENCY LOCATION
          </div>
        </div>
      `,
      iconSize: [0, 0],
    });
  };

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
        zoom: 16,
        minZoom: 14,
        maxZoom: 19,
        zoomControl: true,
      });

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors | CampusShield',
        maxZoom: 19,
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;

      // Handle map click for selection mode
      if (isSelectable && onSelectLocation) {
        map.on('click', (e: L.LeafletMouseEvent) => {
          // Find nearest named campus landmark or mark custom point
          let closestLoc = CAMPUS_LOCATIONS[0];
          let minDistance = Number.MAX_VALUE;

          CAMPUS_LOCATIONS.forEach((loc) => {
            const d = Math.hypot(loc.coordinates.lat - e.latlng.lat, loc.coordinates.lng - e.latlng.lng);
            if (d < minDistance) {
              minDistance = d;
              closestLoc = loc;
            }
          });

          const label = minDistance < 0.0015
            ? closestLoc.label
            : `Campus Coordinate (${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)})`;

          onSelectLocation(label, { lat: e.latlng.lat, lng: e.latlng.lng });
        });
      }
    }

    return () => {
      // Cleanup map on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Render Markers & Updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    // Clear existing markers
    markersGroup.clearLayers();

    // Mode A: Selectable Campus Mode (Student Portal)
    if (isSelectable) {
      CAMPUS_LOCATIONS.forEach((loc) => {
        if (loc.id === 'other') return;
        const isMatch =
          selectedCoordinates &&
          Math.abs(selectedCoordinates.lat - loc.coordinates.lat) < 0.0001 &&
          Math.abs(selectedCoordinates.lng - loc.coordinates.lng) < 0.0001;

        const marker = L.marker([loc.coordinates.lat, loc.coordinates.lng], {
          icon: createCampusBuildingIcon(loc.label.split('(')[0].trim(), Boolean(isMatch)),
        });

        marker.on('click', () => {
          if (onSelectLocation) {
            onSelectLocation(loc.label, loc.coordinates);
          }
        });

        markersGroup.addLayer(marker);
      });

      // Place explicit selected coordinate pin
      if (selectedCoordinates) {
        const selMarker = L.marker([selectedCoordinates.lat, selectedCoordinates.lng], {
          icon: createSelectionPinIcon(),
          zIndexOffset: 1000,
        });
        markersGroup.addLayer(selMarker);
        map.panTo([selectedCoordinates.lat, selectedCoordinates.lng], { animate: true });
      }
    }

    // Mode B: Security Incidents Mode (Security Dashboard)
    if (!isSelectable && incidents.length > 0) {
      incidents.forEach((inc) => {
        // Find or derive coordinates
        let coords = inc.coordinates;
        if (!coords) {
          // Look up matching campus location
          const matchedLoc = CAMPUS_LOCATIONS.find((l) => inc.location.includes(l.label) || inc.location.includes(l.id));
          if (matchedLoc) {
            coords = matchedLoc.coordinates;
          }
        }

        if (coords) {
          const isSelected = selectedIncident?.id === inc.id;
          const marker = L.marker([coords.lat, coords.lng], {
            icon: createIncidentMarkerIcon(inc, isSelected),
            zIndexOffset: isSelected ? 1200 : 500,
          });

          // Popup content with rich info
          const popupContent = `
            <div style="font-family: inherit; font-size: 12px; padding: 2px;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px;">
                <strong style="color: #e11d48; font-family: monospace;">${inc.id}</strong>
                <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #475569;">${inc.status}</span>
              </div>
              <div style="font-weight: 700; color: #0f172a; margin-bottom: 2px;">${inc.category}</div>
              <div style="color: #64748b; font-size: 11px; margin-bottom: 6px;">${inc.location}</div>
              <div style="font-size: 11px; color: #334155; line-height: 1.3;">"${inc.description.slice(0, 100)}${inc.description.length > 100 ? '...' : ''}"</div>
            </div>
          `;
          marker.bindPopup(popupContent);

          marker.on('click', () => {
            if (onSelectIncident) {
              onSelectIncident(inc);
            }
          });

          markersGroup.addLayer(marker);
        }
      });
    }
  }, [incidents, selectedIncident, selectedCoordinates, isSelectable, isDark]);

  // 3. Auto-pan when selected incident changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedIncident) return;

    let coords = selectedIncident.coordinates;
    if (!coords) {
      const matched = CAMPUS_LOCATIONS.find((l) => selectedIncident.location.includes(l.label));
      if (matched) coords = matched.coordinates;
    }

    if (coords) {
      map.flyTo([coords.lat, coords.lng], 17, { duration: 1 });
    }
  }, [selectedIncident]);

  const handleResetView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([CAMPUS_CENTER.lat, CAMPUS_CENTER.lng], 16);
    }
  };

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg ${className}`}>
      {/* Map Header Tool Strip */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-md flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span>{isSelectable ? 'Click Campus Map to Pin Location' : 'Live Campus Incident Map'}</span>
        </div>
      </div>

      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleResetView}
          title="Reset to Campus Center"
          className="p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500 shadow-md transition"
        >
          <Navigation className="w-4 h-4" />
        </button>
      </div>

      {/* Actual Map Container */}
      <div
        ref={mapContainerRef}
        style={{ height, width: '100%' }}
        className="z-10 focus:outline-none"
      />

      {/* Map Footer Bar */}
      <div className="px-4 py-2 bg-slate-100/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>Reported</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>In Progress</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Resolved</span>
          </span>
        </div>
        <span className="font-mono text-[10px]">Campus Anchor: 37.4275° N, 122.1697° W</span>
      </div>
    </div>
  );
};
