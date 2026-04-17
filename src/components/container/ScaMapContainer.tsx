'use client';

import { useState, useEffect, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { ref, push, set, onValue } from 'firebase/database';
import { NavermapsProvider, Container as MapContainer, NaverMap, Marker, useNavermaps } from 'react-naver-maps';
import { MapPin, X, Plus } from 'lucide-react';

interface ScaLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description: string;
}

function MapComponent({ locations, onMapClick }: { locations: ScaLocation[], onMapClick: (e: any) => void }) {
  const navermaps = useNavermaps();
  return (
    <NaverMap
      defaultCenter={{ lat: 37.5665, lng: 126.9780 }}
      defaultZoom={15}
      onClick={onMapClick}
    >
      {locations.map((loc) => (
        <Marker
          key={loc.id}
          position={{ lat: loc.lat, lng: loc.lng }}
          title={loc.name}
        />
      ))}
    </NaverMap>
  );
}

export default function ScaMapContainer() {
  const [locations, setLocations] = useState<ScaLocation[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [tempCoords, setTempCoords] = useState<{ lat: number, lng: number } | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const scaRef = ref(db, 'sca_locations_v2');
    return onValue(scaRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setLocations(Object.keys(data).map(key => ({ id: key, ...data[key] })));
      } else {
        setLocations([]);
      }
    });
  }, []);

  const handleMapClick = (e: any) => {
    setTempCoords({ lat: e.coord.lat(), lng: e.coord.lng() });
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    if (!tempCoords || !name) return;
    try {
      const scaRef = ref(db, 'sca_locations_v2');
      const newScaRef = push(scaRef);
      await set(newScaRef, {
        name,
        description,
        lat: tempCoords.lat,
        lng: tempCoords.lng,
        createdAt: new Date().toISOString()
      });
      setName(''); setDescription(''); setIsFormOpen(false);
    } catch (err) { console.error(err); }
  };

  return (
    <main className="h-screen w-full relative">
        <NavermapsProvider ncpClientId="j2d1t98gbb">
            <MapContainer className="w-full h-full">
                <MapComponent locations={locations} onMapClick={handleMapClick} />
            </MapContainer>
        </NavermapsProvider>

        {isFormOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">새로운 카페 기록</h3>
                <button onClick={() => setIsFormOpen(false)}><X size={20}/></button>
              </div>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="카페 이름" className="w-full p-3 mb-2 bg-gray-100 rounded-xl outline-none" />
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="특징 기록" className="w-full p-3 mb-4 bg-gray-100 rounded-xl min-h-[80px]" />
              <button onClick={handleSave} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold">저장하기</button>
            </div>
          </div>
        )}
    </main>
  );
}
