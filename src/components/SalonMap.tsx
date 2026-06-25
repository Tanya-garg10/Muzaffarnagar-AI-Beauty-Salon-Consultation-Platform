import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Salon } from '../types';

interface SalonMapProps {
  salons: Salon[];
  selectedSalonId: string | null;
  onSelectSalon: (salonId: string) => void;
}

export const SalonMap: React.FC<SalonMapProps> = ({
  salons,
  selectedSalonId,
  onSelectSalon,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  // Center of Muzaffarnagar
  const MUZAFFARNAGAR_CENTER: [number, number] = [29.4727, 77.7085];

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet map if not already created
    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: MUZAFFARNAGAR_CENTER,
        zoom: 13,
        zoomControl: false, // Custom position below
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      // Add zoom control at bottom-right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapRef.current = map;
    }

    const map = mapRef.current;

    // Clear existing markers
    Object.values(markersRef.current).forEach((marker) => {
      if (marker) {
        (marker as L.Marker).remove();
      }
    });
    markersRef.current = {};

    // Custom SVG styled Pin using L.divIcon
    const createCustomIcon = (isHighlighted: boolean) => {
      const colorClass = isHighlighted 
        ? 'from-rose-600 to-amber-600 scale-125 ring-4 ring-rose-200 dark:ring-rose-950/50 z-[1000]' 
        : 'from-rose-500 to-amber-500 hover:scale-110';
      
      return L.divIcon({
        html: `
          <div class="relative flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-tr ${colorClass} text-white shadow-xl border-2 border-white dark:border-slate-900 transition-all duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="6" cy="6" r="3"></circle>
              <circle cx="6" cy="18" r="3"></circle>
              <line x1="9.8" y1="8.2" x2="22" y2="20.4"></line>
              <line x1="22" y1="3.6" x2="11.5" y2="14.1"></line>
            </svg>
            <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] ${isHighlighted ? 'border-t-rose-600' : 'border-t-rose-500'}"></div>
          </div>
        `,
        className: 'custom-salon-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -32]
      });
    };

    // Add new markers
    salons.forEach((salon) => {
      if (salon.latitude && salon.longitude) {
        const isSelected = salon.id === selectedSalonId;
        const icon = createCustomIcon(isSelected);

        const marker = L.marker([salon.latitude, salon.longitude], { icon })
          .addTo(map);

        // Custom HTML popup matching the App's premium design
        const popupContent = `
          <div class="p-2.5 font-sans min-w-[180px] max-w-[220px]">
            <img src="${salon.image}" class="w-full h-20 object-cover rounded-xl mb-2" alt="${salon.name}" />
            <h4 class="font-extrabold text-xs text-slate-900 leading-snug mb-0.5">${salon.name}</h4>
            <div class="flex items-center gap-1 mb-1.5">
              <span class="text-amber-500 text-xs">★</span>
              <span class="text-[10px] font-black text-slate-700">${salon.rating}</span>
              <span class="text-[10px] text-slate-400">(${salon.reviewsCount} reviews)</span>
            </div>
            <p class="text-[10px] text-slate-500 leading-snug mb-2 flex items-center gap-0.5">
              <span>📍</span> ${salon.area}
            </p>
            <button 
              id="popup-btn-${salon.id}" 
              class="w-full py-1.5 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-extrabold text-[10px] rounded-lg shadow-sm hover:shadow transition-all text-center uppercase tracking-wider"
            >
              View Salon Details
            </button>
          </div>
        `;

        marker.bindPopup(popupContent, {
          closeButton: false,
          className: 'custom-salon-popup',
        });

        // Add event listener inside popup open
        marker.on('popupopen', () => {
          const btn = document.getElementById(`popup-btn-${salon.id}`);
          if (btn) {
            btn.onclick = (e) => {
              e.preventDefault();
              onSelectSalon(salon.id);
            };
          }
        });

        // Click marker without opening popup can select as well
        marker.on('click', () => {
          // If you want to fly to marker
          map.flyTo([salon.latitude!, salon.longitude!], 15, { duration: 1.2 });
        });

        markersRef.current[salon.id] = marker;
      }
    });

    // Clean up on component unmount
    return () => {
      // Keep map initialized but clean up on structural updates
    };
  }, [salons, selectedSalonId, onSelectSalon]);

  // Handle flying/pan to selected salon
  useEffect(() => {
    if (selectedSalonId && mapRef.current) {
      const selectedSalon = salons.find((s) => s.id === selectedSalonId);
      if (selectedSalon && selectedSalon.latitude && selectedSalon.longitude) {
        mapRef.current.flyTo([selectedSalon.latitude, selectedSalon.longitude], 15, {
          duration: 1.5,
        });

        // Open popup of selected marker
        const marker = markersRef.current[selectedSalonId];
        if (marker) {
          setTimeout(() => {
            marker.openPopup();
          }, 400);
        }
      }
    }
  }, [selectedSalonId, salons]);

  return (
    <div className="relative w-full h-full rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm bg-slate-50 dark:bg-slate-900/50">
      {/* Map container */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Embedded Styles for custom leaflet popups & container */}
      <style dangerouslySetInnerHTML={{ __html: `
        .leaflet-container {
          font-family: inherit;
        }
        .custom-salon-popup .leaflet-popup-content-wrapper {
          border-radius: 20px !important;
          padding: 2px !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
          background-color: white !important;
          border: 1px solid #f1f5f9;
        }
        .dark .custom-salon-popup .leaflet-popup-content-wrapper {
          background-color: #0f172a !important;
          border: 1px solid #1e293b;
        }
        .custom-salon-popup .leaflet-popup-content {
          margin: 0 !important;
          padding: 0 !important;
        }
        .custom-salon-popup .leaflet-popup-tip-container {
          display: none !important;
        }
        /* Style default tile layer slightly with grayscale or warm tones in dark mode */
        .dark .leaflet-tile {
          filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
        }
        .leaflet-bar {
          border: none !important;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1) !important;
          border-radius: 12px !important;
          overflow: hidden;
        }
        .leaflet-bar a {
          background-color: white !important;
          color: #475569 !important;
          border: 1px solid #f1f5f9 !important;
          transition: all 0.2s;
        }
        .dark .leaflet-bar a {
          background-color: #1e293b !important;
          color: #94a3b8 !important;
          border: 1px solid #334155 !important;
        }
        .leaflet-bar a:hover {
          background-color: #f8fafc !important;
          color: #0f172a !important;
        }
        .dark .leaflet-bar a:hover {
          background-color: #334155 !important;
          color: #f8fafc !important;
        }
      `}} />
    </div>
  );
};
