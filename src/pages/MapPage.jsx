import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { mockProperties } from '../data/mockProperties';
import { LogOut, Filter, MapPin, Phone, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons based on property type
const buyIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const rentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function MapPage({ onLogout }) {
  const navigate = useNavigate();
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'buy', 'rent'
  const [maxPrice, setMaxPrice] = useState(20000000);

  const CAIRO_CENTER = [30.0444, 31.2357];

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const filteredProperties = mockProperties.filter(p => {
    if (filterMode !== 'all' && p.type !== filterMode) return false;
    
    // Convert price string to number for basic filtering
    const priceNum = parseInt(p.price.replace(/[^0-9]/g, ''), 10);
    if (priceNum > maxPrice) return false;
    
    return true;
  });

  return (
    <div className="flex h-screen bg-[#0F172A] text-white overflow-hidden relative font-sans">
      
      {/* Sidebar Filters */}
      <div className="absolute top-0 left-0 bottom-0 w-80 bg-[#1A202C]/95 backdrop-blur-md z-[1000] border-r border-slate-700/50 shadow-2xl p-6 flex flex-col transform transition-transform duration-300">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-700">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-lg shadow-[0_0_15px_rgba(37,99,235,0.5)]">
            RE
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-wide">Real Estate</h1>
            <p className="text-xs text-slate-400">Discover properties in Cairo</p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-semibold text-lg mb-6">
          <Filter className="text-blue-500" size={20} />
          Filters
        </div>

        {/* Property Type Filter */}
        <div className="mb-8">
          <label className="text-sm font-medium text-slate-300 mb-3 block">Property Type</label>
          <div className="flex bg-slate-800 p-1 rounded-xl">
            <button 
              onClick={() => setFilterMode('all')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${filterMode === 'all' ? 'bg-blue-600 shadow-md text-white' : 'text-slate-400 hover:text-white'}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilterMode('buy')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${filterMode === 'buy' ? 'bg-emerald-600 shadow-md text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Buy
            </button>
            <button 
              onClick={() => setFilterMode('rent')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${filterMode === 'rent' ? 'bg-blue-600 shadow-md text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Rent
            </button>
          </div>
        </div>

        {/* Price Slider */}
        <div className="mb-8">
          <label className="text-sm font-medium text-slate-300 mb-3 flex justify-between">
            Max Price
            <span className="text-blue-400 font-bold">{maxPrice.toLocaleString()} EGP</span>
          </label>
          <input 
            type="range" 
            min="5000" 
            max="20000000" 
            step="5000"
            value={maxPrice} 
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-medium">
            <span>5K EGP</span>
            <span>20M EGP</span>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-700">
          <div className="bg-slate-800/50 rounded-xl p-4 mb-4 border border-slate-700/50">
            <p className="text-sm font-medium text-slate-300 mb-2">Legend</p>
            <div className="flex items-center gap-3 mb-2">
              <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png" className="h-5" alt="buy" />
              <span className="text-xs text-slate-400">For Sale</span>
            </div>
            <div className="flex items-center gap-3">
              <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png" className="h-5" alt="rent" />
              <span className="text-xs text-slate-400">For Rent</span>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors font-medium text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 ml-80 h-full relative z-0">
        <MapContainer 
          center={CAIRO_CENTER} 
          zoom={12} 
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          
          {filteredProperties.map(property => (
            <Marker 
              key={property.id} 
              position={property.location}
              icon={property.type === 'buy' ? buyIcon : rentIcon}
            >
              <Popup className="custom-popup" closeButton={false} minWidth={280}>
                <div className="bg-white rounded-xl overflow-hidden shadow-xl -m-3 border-0">
                  <div className="h-36 w-full relative">
                    <img src={property.imageUrl} alt={property.title} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className={`px-2 py-1 text-[10px] uppercase tracking-wider font-bold rounded-md shadow-sm text-white ${property.type === 'buy' ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                        For {property.type}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#1e293b] text-base leading-tight mb-1">{property.title}</h3>
                    <div className="flex items-center gap-1 text-slate-500 text-xs mb-3">
                      <MapPin size={12} /> Cairo
                    </div>
                    <p className="font-extrabold text-[#3b82f6] text-lg mb-3">{property.price}</p>
                    <p className="text-slate-600 text-xs line-clamp-2 mb-4">
                      {property.description}
                    </p>
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Mail size={14} className="text-slate-400" /> {property.contactEmail}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Phone size={14} className="text-slate-400" /> {property.contactPhone}
                      </div>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        {/* Top right floating info */}
        <div className="absolute top-6 right-6 z-[1000] bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg border border-white/20">
          <p className="text-xs font-bold text-slate-800">
            Showing <span className="text-blue-600">{filteredProperties.length}</span> properties
          </p>
        </div>
      </div>
    </div>
  );
}
