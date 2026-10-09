import { useState, useMemo } from 'react';
import type { FC } from 'react';
import {
  Lightbulb,
  AirVent,
  Blinds,
  Scan,
  ShieldAlert,
  Zap,
  Lock,
  Unlock,
  Search,
  Filter,
  Grid,
  List,
  ArrowUpRight,
  ShieldCheck,
  Power,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  Minus,
  Plus,
} from 'lucide-react';
import type { Room3DConfig, DeviceItem } from '../../../types/room3d';
import { getRoomForDeviceId } from '../../../hooks/useDigitalTwin';
import type { HomeTwinState } from '../../../services/digitalTwinService';
import { FLOORS } from '../../../config/houseLayout';
import { DeviceToggle } from '../../common/DeviceToggle/DeviceToggle';

export interface DevicesPageProps {
  roomsData: Room3DConfig[];
  twinState: HomeTwinState;
  isConnected: boolean;
  onToggleDevice: (roomId: string, deviceId: string, customValue?: boolean | number | string) => void;
  onNavigateToRoom: (roomId: string, floor: number) => void;
}

type DeviceCategory = 'all' | 'lights' | 'climate' | 'power' | 'lock' | 'blinds' | 'motion' | 'smoke' | 'sensor';
type ViewMode = 'grid' | 'table';
type StatusFilter = 'all' | 'active' | 'standby';

interface FlatDevice extends DeviceItem {
  roomName: string;
  floor: number;
  roomType: string;
}

export const DevicesPage: FC<DevicesPageProps> = ({
  roomsData,
  twinState,
  isConnected,
  onToggleDevice,
  onNavigateToRoom,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DeviceCategory>('all');
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'room' | 'power' | 'type'>('room');

  // Room lookup map
  const roomMap = useMemo(() => {
    const map = new Map<string, Room3DConfig>();
    for (const r of roomsData) {
      map.set(r.id.toLowerCase(), r);
    }
    return map;
  }, [roomsData]);

  // Flatten and merge all devices across all rooms and twinState
  const allDevices = useMemo<FlatDevice[]>(() => {
    const deviceMap = new Map<string, FlatDevice>();

    // 1. First add from roomsData
    for (const room of roomsData) {
      for (const dev of room.telemetry.devices) {
        deviceMap.set(dev.id, {
          ...dev,
          room: dev.room || room.id,
          roomName: room.name,
          floor: room.floor,
          roomType: room.type,
        });
      }
    }

    // 2. Supplement from twinState (to catch all live devices)
    for (const [id, liveDev] of Object.entries(twinState)) {
      const mappedRoom = getRoomForDeviceId(id) || getRoomForDeviceId(liveDev.id);
      const effectiveRoom = (liveDev.room && liveDev.room !== 'general' ? liveDev.room : mappedRoom || liveDev.room || 'general').toLowerCase();
      const roomObj = roomMap.get(effectiveRoom);
      const roomName = roomObj ? roomObj.name : liveDev.room || 'General';
      const floor = roomObj ? roomObj.floor : 1;
      const roomType = roomObj ? roomObj.type : 'living';

      const existing = deviceMap.get(id);
      const isOn =
        typeof liveDev.value === 'boolean'
          ? liveDev.value
          : typeof liveDev.value === 'number'
            ? liveDev.value > 0
            : liveDev.value === 'true' || liveDev.value === 'on';

      deviceMap.set(id, {
        id,
        name: liveDev.name || existing?.name || id,
        type: liveDev.type || existing?.type || 'sensor',
        room: effectiveRoom,
        roomName,
        floor,
        roomType,
        isOn: existing ? existing.isOn : isOn,
        value: liveDev.value !== undefined ? liveDev.value : existing?.value,
        unit: liveDev.unit || existing?.unit,
        powerKw: typeof liveDev.powerKw === 'number' ? liveDev.powerKw : existing?.powerKw,
        stateDescription: liveDev.stateDescription || existing?.stateDescription || (isOn ? 'Active' : 'Standby'),
        statusText: liveDev.statusText || existing?.statusText || (isOn ? 'Online' : 'Standby'),
        isInteractive: liveDev.isInteractive ?? existing?.isInteractive ?? (typeof liveDev.value === 'boolean'),
        lastUpdated: liveDev.lastUpdated || existing?.lastUpdated,
      });
    }

    return Array.from(deviceMap.values());
  }, [roomsData, twinState, roomMap]);

  // Filtered devices list
  const filteredDevices = useMemo(() => {
    return allDevices.filter((dev) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = dev.name.toLowerCase().includes(q);
        const matchesId = dev.id.toLowerCase().includes(q);
        const matchesRoom = dev.roomName.toLowerCase().includes(q);
        const matchesType = dev.type.toLowerCase().includes(q);
        if (!matchesName && !matchesId && !matchesRoom && !matchesType) return false;
      }

      // Category filter
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'sensor') {
          if (dev.type !== 'sensor' && dev.type !== 'motion' && dev.type !== 'smoke') return false;
        } else if (dev.type !== selectedCategory) {
          return false;
        }
      }

      // Room filter
      if (selectedRoom !== 'all' && dev.room !== selectedRoom) {
        return false;
      }

      // Floor filter
      if (selectedFloor !== 'all' && dev.floor !== selectedFloor) {
        return false;
      }

      // Status filter
      if (statusFilter === 'active') {
        if (dev.isOn === false || dev.value === false) return false;
      } else if (statusFilter === 'standby') {
        if (dev.isOn !== false && dev.value !== false) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'room') return a.roomName.localeCompare(b.roomName);
      if (sortBy === 'type') return a.type.localeCompare(b.type);
      if (sortBy === 'power') return (b.powerKw || 0) - (a.powerKw || 0);
      return 0;
    });
  }, [allDevices, searchQuery, selectedCategory, selectedRoom, selectedFloor, statusFilter, sortBy]);

  // Aggregate statistics
  const stats = useMemo(() => {
    const total = allDevices.length;
    const active = allDevices.filter((d) => d.isOn !== false && d.value !== false).length;
    const totalPower = allDevices.reduce((sum, d) => {
      if (d.isOn !== false && typeof d.powerKw === 'number') {
        return sum + d.powerKw;
      }
      return sum;
    }, 0);
    const lightsCount = allDevices.filter((d) => d.type === 'lights').length;
    const activeLights = allDevices.filter((d) => d.type === 'lights' && d.isOn).length;
    const climateCount = allDevices.filter((d) => d.type === 'climate').length;
    const activeClimate = allDevices.filter((d) => d.type === 'climate' && d.isOn).length;
    const locksCount = allDevices.filter((d) => d.type === 'lock').length;
    const securedLocks = allDevices.filter((d) => d.type === 'lock' && (d.isOn || d.value === true)).length;

    return {
      total,
      active,
      totalPower: parseFloat(totalPower.toFixed(2)),
      lightsCount,
      activeLights,
      climateCount,
      activeClimate,
      locksCount,
      securedLocks,
    };
  }, [allDevices]);

  // Bulk actions helpers
  const handleTurnAllLights = (turnOn: boolean) => {
    const lightDevices = allDevices.filter((d) => d.type === 'lights');
    for (const dev of lightDevices) {
      if (dev.room) {
        onToggleDevice(dev.room, dev.id, turnOn);
      }
    }
  };

  const handleLockAllDoors = () => {
    const lockDevices = allDevices.filter((d) => d.type === 'lock');
    for (const dev of lockDevices) {
      if (dev.room) {
        onToggleDevice(dev.room, dev.id, true);
      }
    }
  };

  // Icon selector with styling
  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'lights':
        return <Lightbulb className="w-4 h-4 stroke-[2]" />;
      case 'climate':
        return <AirVent className="w-4 h-4 stroke-[2]" />;
      case 'blinds':
        return <Blinds className="w-4 h-4 stroke-[2]" />;
      case 'motion':
        return <Scan className="w-4 h-4 stroke-[2]" />;
      case 'smoke':
        return <ShieldAlert className="w-4 h-4 stroke-[2]" />;
      case 'lock':
        return <Lock className="w-4 h-4 stroke-[2]" />;
      case 'power':
        return <Zap className="w-4 h-4 stroke-[2]" />;
      default:
        return <SlidersHorizontal className="w-4 h-4 stroke-[2]" />;
    }
  };

  const getCategoryTheme = (type: string, isOn?: boolean) => {
    if (!isOn) {
      return {
        bg: 'bg-slate-100 text-slate-500',
        badge: 'bg-slate-100 text-slate-600 border-slate-200',
      };
    }
    switch (type) {
      case 'lights':
        return {
          bg: 'bg-amber-100 text-amber-700',
          badge: 'bg-amber-50 text-amber-800 border-amber-200',
        };
      case 'climate':
        return {
          bg: 'bg-sky-100 text-sky-700',
          badge: 'bg-sky-50 text-sky-800 border-sky-200',
        };
      case 'blinds':
        return {
          bg: 'bg-indigo-100 text-indigo-700',
          badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        };
      case 'lock':
        return {
          bg: 'bg-emerald-100 text-emerald-700',
          badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        };
      case 'power':
        return {
          bg: 'bg-purple-100 text-purple-700',
          badge: 'bg-purple-50 text-purple-800 border-purple-200',
        };
      case 'smoke':
        return {
          bg: 'bg-rose-100 text-rose-700',
          badge: 'bg-rose-50 text-rose-800 border-rose-200',
        };
      default:
        return {
          bg: 'bg-emerald-100 text-emerald-700',
          badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        };
    }
  };

  const categories: { id: DeviceCategory; label: string; icon: typeof Lightbulb }[] = [
    { id: 'all', label: 'All Devices', icon: SlidersHorizontal },
    { id: 'lights', label: 'Lights', icon: Lightbulb },
    { id: 'climate', label: 'Climate & AC', icon: AirVent },
    { id: 'power', label: 'Appliances & Power', icon: Zap },
    { id: 'lock', label: 'Security & Locks', icon: Lock },
    { id: 'blinds', label: 'Shades & Blinds', icon: Blinds },
    { id: 'sensor', label: 'Sensors & Alarms', icon: Scan },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* 1. Page Header Bar */}
      <div className="py-6 px-8 bg-white border-b border-slate-200 shadow-xs flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-slate-400">
              Page <span className="mx-1">/</span> Devices
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5 flex items-center gap-2.5">
              <span>Smart Home Devices</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                {isConnected ? 'MQTT & WebSocket Live' : 'Disconnected'}
              </span>
            </h1>
          </div>

          {/* Quick Bulk Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleTurnAllLights(false)}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
              title="Turn off all smart lights in the house"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>All Lights Off</span>
            </button>

            <button
              type="button"
              onClick={() => handleTurnAllLights(true)}
              className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
              title="Turn on all smart lights"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>All Lights On</span>
            </button>

            <button
              type="button"
              onClick={handleLockAllDoors}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition shadow-xs cursor-pointer"
              title="Secure all exterior door locks"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Lock All Doors</span>
            </button>
          </div>
        </div>

        {/* 2. Top Summary KPI Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-slate-500">Total Devices</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{stats.total}</div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">12 rooms mapped</div>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-emerald-800">Active / Online</div>
            <div className="text-xl font-bold text-emerald-700 mt-0.5">{stats.active}</div>
            <div className="text-[10px] text-emerald-600 font-medium mt-0.5">
              {Math.round((stats.active / (stats.total || 1)) * 100)}% active
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-slate-500">Total Load Draw</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{stats.totalPower} kW</div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
              {Math.round(stats.totalPower * 1000)} Watts live
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-slate-500">Lights Active</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {stats.activeLights} <span className="text-xs font-normal text-slate-400">/ {stats.lightsCount}</span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">Cove & recessed</div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-slate-500">Climate Zones</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {stats.activeClimate} <span className="text-xs font-normal text-slate-400">/ {stats.climateCount}</span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">HVAC & underfloor</div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-slate-500">Security Perimeter</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {stats.securedLocks} <span className="text-xs font-normal text-slate-400">/ {stats.locksCount}</span>
            </div>
            <div className="text-[10px] text-emerald-600 font-medium mt-0.5">All locks secured</div>
          </div>
        </div>
      </div>

      {/* 3. Filter Bar & Controls */}
      <div className="px-8 py-4 bg-slate-50 border-b border-slate-200 flex flex-col gap-3">
        {/* Category Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search, Room, Floor, Status, and View Mode row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search input */}
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search devices by name, type, room, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Room Selector */}
            <div className="relative">
              <select
                aria-label="Filter by Room"
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer"
              >
                <option value="all">All Rooms ({roomsData.length})</option>
                {roomsData.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (Floor {r.floor})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Floor Selector */}
            <div className="relative">
              <select
                aria-label="Filter by Floor"
                value={selectedFloor}
                onChange={(e) => setSelectedFloor(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="appearance-none pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer"
              >
                <option value="all">All Floors</option>
                {FLOORS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.shortName}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="appearance-none pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="standby">Standby / Off</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                aria-label="Sort Devices"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer"
              >
                <option value="room">Sort by Room</option>
                <option value="name">Sort by Name</option>
                <option value="type">Sort by Type</option>
                <option value="power">Sort by Power Draw</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'grid' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Grid View"
                aria-label="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'table' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Table List View"
                aria-label="Table List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Devices Content Section */}
      <div className="p-8 flex-1">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-semibold text-slate-500">
            Showing <span className="font-bold text-slate-900">{filteredDevices.length}</span> of {allDevices.length} devices
          </div>
        </div>

        {filteredDevices.length === 0 ? (
          <div className="w-full py-16 bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center p-6">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
              <Filter className="w-6 h-6 stroke-[1.5]" />
            </div>
            <div className="text-sm font-bold text-slate-800">No Devices Found</div>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              No smart devices match the selected filters or search query. Try resetting your search or picking another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedRoom('all');
                setSelectedFloor('all');
                setStatusFilter('all');
              }}
              className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View Layout */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredDevices.map((device) => {
              const theme = getCategoryTheme(device.type, device.isOn !== false && device.value !== false);
              const isBinary = typeof device.value === 'boolean' || device.type === 'lights' || device.type === 'blinds' || device.type === 'lock';

              return (
                <div
                  key={device.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition-all duration-150 group"
                >
                  {/* Card Header: Icon, Type Badge & Room Link */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.bg}`}>
                        {getDeviceIcon(device.type)}
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <button
                          type="button"
                          onClick={() => device.room && onNavigateToRoom(device.room, device.floor)}
                          className="text-[11px] font-semibold text-slate-500 hover:text-emerald-700 bg-slate-50 hover:bg-emerald-50 border border-slate-200/70 hover:border-emerald-200 px-2 py-0.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
                          title={`Navigate to ${device.roomName} in 3D Visualization`}
                        >
                          <span>{device.roomName}</span>
                          <ArrowUpRight className="w-3 h-3 stroke-[2]" />
                        </button>
                        <span className="text-[10px] text-slate-400 font-mono font-medium">Floor {device.floor}</span>
                      </div>
                    </div>

                    {/* Device Name & ID */}
                    <div className="mb-2">
                      <div className="text-sm font-bold text-slate-900 group-hover:text-slate-800 leading-snug">
                        {device.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">{device.id}</div>
                    </div>

                    {/* State Description */}
                    <div className="text-xs text-slate-600 font-medium mb-3 min-h-[1.25rem]">
                      {device.stateDescription || (device.isOn ? 'Active · Online' : 'Standby / Off')}
                    </div>
                  </div>

                  {/* Card Footer: Metrics & Interactive Controls */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {/* Value & Power Draw tags */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {typeof device.value === 'number' && (
                        <span className="text-xs font-bold text-slate-800 px-2 py-0.5 rounded-md bg-slate-100">
                          {device.value}
                          {device.unit || ''}
                        </span>
                      )}

                      {typeof device.powerKw === 'number' && device.powerKw > 0 && device.isOn !== false && (
                        <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 border border-purple-200/60 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                          <Zap className="w-3 h-3" />
                          <span>{device.powerKw} kW</span>
                        </span>
                      )}

                      {!device.isInteractive && (
                        <span className="text-[10px] font-semibold text-slate-500 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200">
                          {device.statusText || 'Telemetry'}
                        </span>
                      )}
                    </div>

                    {/* Interactive Action Control */}
                    <div>
                      {device.isInteractive ? (
                        device.type === 'climate' && typeof device.value === 'number' ? (
                          /* Climate Stepper Controls */
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                const current = typeof device.value === 'number' ? device.value : 21.0;
                                const nextVal = parseFloat((current - 0.5).toFixed(1));
                                if (device.room) onToggleDevice(device.room, device.id, nextVal);
                              }}
                              className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                              title="Decrease Temperature Target"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold font-mono px-1">{device.value}°C</span>
                            <button
                              type="button"
                              onClick={() => {
                                const current = typeof device.value === 'number' ? device.value : 21.0;
                                const nextVal = parseFloat((current + 0.5).toFixed(1));
                                if (device.room) onToggleDevice(device.room, device.id, nextVal);
                              }}
                              className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                              title="Increase Temperature Target"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : device.type === 'lock' ? (
                          /* Lock / Unlock Button */
                          <button
                            type="button"
                            onClick={() => {
                              const nextVal = !device.isOn;
                              if (device.room) onToggleDevice(device.room, device.id, nextVal);
                            }}
                            className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1 transition ${
                              device.isOn
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            {device.isOn ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            <span>{device.isOn ? 'Locked' : 'Unlocked'}</span>
                          </button>
                        ) : isBinary ? (
                          /* Standard Toggle Switch */
                          <DeviceToggle
                            checked={device.isOn ?? false}
                            onChange={() => {
                              if (device.room) onToggleDevice(device.room, device.id, !device.isOn);
                            }}
                            ariaLabel={`Toggle ${device.name}`}
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (device.room) onToggleDevice(device.room, device.id, !device.isOn);
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                        )
                      ) : (
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/50">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>Live</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table List View Layout */
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Device</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Room & Floor</th>
                  <th className="py-3 px-4">Current Value / Status</th>
                  <th className="py-3 px-4">Power Load</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredDevices.map((device) => {
                  const theme = getCategoryTheme(device.type, device.isOn !== false && device.value !== false);
                  return (
                    <tr key={device.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Name & ID */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${theme.bg}`}>
                            {getDeviceIcon(device.type)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{device.name}</div>
                            <div className="text-[11px] font-mono text-slate-400">{device.id}</div>
                          </div>
                        </div>
                      </td>

                      {/* Type */}
                      <td className="py-3 px-4">
                        <span className="capitalize font-semibold text-slate-700 px-2 py-0.5 rounded-md bg-slate-100 text-[11px]">
                          {device.type}
                        </span>
                      </td>

                      {/* Room & Floor */}
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => device.room && onNavigateToRoom(device.room, device.floor)}
                          className="font-semibold text-slate-700 hover:text-emerald-700 flex items-center gap-1 transition cursor-pointer"
                        >
                          <span>{device.roomName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">(Floor {device.floor})</span>
                        </button>
                      </td>

                      {/* Value & State Description */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{device.stateDescription || '-'}</div>
                      </td>

                      {/* Power Load */}
                      <td className="py-3 px-4">
                        {typeof device.powerKw === 'number' && device.powerKw > 0 && device.isOn !== false ? (
                          <span className="font-bold text-purple-700 font-mono">{device.powerKw} kW</span>
                        ) : (
                          <span className="text-slate-400 font-mono">0.00 kW</span>
                        )}
                      </td>

                      {/* Interactive Controls */}
                      <td className="py-3 px-4 text-right">
                        {device.isInteractive ? (
                          <div className="inline-flex items-center justify-end">
                            <DeviceToggle
                              checked={device.isOn ?? false}
                              onChange={() => {
                                if (device.room) onToggleDevice(device.room, device.id, !device.isOn);
                              }}
                              ariaLabel={`Toggle ${device.name}`}
                            />
                          </div>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-500 px-2 py-0.5 rounded-md bg-slate-100">
                            {device.statusText || 'Sensor'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DevicesPage;
