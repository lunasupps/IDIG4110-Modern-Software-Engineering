import "./LiveFloorplanDisplay.css";
import React from "react";
import type { FloorLevel, RoomNode } from "~/types/digital-twin";

export interface LiveFloorplanDisplayProps {
  imageSrc?: string;
  renderMode?: string;
  floor?: string | number;
  floors?: FloorLevel[];
  selectedRoomName?: string;
  selectedRoom?: RoomNode;
  rooms?: RoomNode[];
  onSelectRoom?: (roomId: string) => void;
  onFloorChange?: (floor: string | number) => void;
}

export function LiveFloorplanDisplay({
  imageSrc,
  renderMode = "TOP-DOWN",
  floor = 1,
  floors = [
    { id: -1, name: "SUB-LEVEL -1", imageSrc: "/sims-layer-minus-1.png" },
    { id: 1, name: "GROUND LEVEL 01", imageSrc: "/sims-layer-1.png" },
    { id: 2, name: "UPPER LEVEL 02", imageSrc: "/sims-layer-2.png" },
  ],
  selectedRoomName = "KITCHEN",
  selectedRoom,
  rooms = [],
  onSelectRoom,
  onFloorChange,
}: LiveFloorplanDisplayProps) {
  // Default coordinates mapping for standard rooms on the Sims house layout
  const roomCoordinates: Record<string, { top: string; left: string; width: string; height: string }> = {
    // Floor 1
    kitchen: { top: "12.1%", left: "54.3%", width: "28%", height: "26.1%" },
    dining: { top: "38.7%", left: "54.3%", width: "32.7%", height: "53.4%" },
    living: { top: "54.7%", left: "16%", width: "37.7%", height: "31.9%" },
    entrance: { top: "38.6%", left: "40%", width: "13.8%", height: "21.2%" },
    garage: { top: "28.1%", left: "16.1%", width: "23.3%", height: "26%" },
    // Floor 2
    master_bedroom: { top: "30%", left: "18%", width: "34%", height: "40%" },
    bedroom2: { top: "56%", left: "18%", width: "34%", height: "36%" },
    bathroom: { top: "15%", left: "53%", width: "22%", height: "28%" },
    balcony: { top: "45%", left: "53%", width: "32%", height: "45%" },
    // Floor -1
    storage: { top: "20%", left: "20%", width: "32%", height: "55%" },
    utility: { top: "20%", left: "53%", width: "32%", height: "30%" },
    workshop: { top: "52%", left: "53%", width: "32%", height: "25%" },
  };

  const matchedFloor = floors?.find((f) => String(f.id) === String(floor));
  const currentImageSrc =
    imageSrc ||
    matchedFloor?.imageSrc ||
    (String(floor) === "2"
      ? "/sims-layer-2.png"
      : String(floor) === "-1"
      ? "/sims-layer-minus-1.png"
      : "/sims-layer-1.png");

  // Filter rooms to display on the current floor if rooms have floor metadata
  const floorRooms = rooms.filter(
    (room) => room.floor === undefined || String(room.floor) === String(floor)
  );

  const isSelectedRoomOnActiveFloor =
    !selectedRoom ||
    selectedRoom.floor === undefined ||
    String(selectedRoom.floor) === String(floor);

  const [aspectRatio, setAspectRatio] = React.useState<number | undefined>(1454 / 1293);

  const currentCoords = isSelectedRoomOnActiveFloor
    ? selectedRoom?.highlightCoordinates ||
      (selectedRoom?.id ? roomCoordinates[selectedRoom.id.toLowerCase()] : roomCoordinates["kitchen"])
    : null;

  return (
    <div className="floorplan-container">
      {/* Top HUD Badges */}
      <div className="floorplan-hud-badges">
        <div className="floorplan-badge floorplan-badge-emerald">
          RENDER MODE: {renderMode}
        </div>

        {floors && floors.length > 0 ? (
          <div className="floorplan-floor-selector">
            <span className="floorplan-floor-label">FLOOR:</span>
            {floors.map((f) => {
              const isActive = String(f.id) === String(floor);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onFloorChange?.(f.id)}
                  className={`floorplan-floor-btn ${
                    isActive ? "floorplan-floor-btn-active" : "floorplan-floor-btn-inactive"
                  }`}
                  title={f.name}
                >
                  {f.id}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="floorplan-badge floorplan-badge-emerald">
            FLOOR: {floor}
          </div>
        )}

        <div className="floorplan-badge floorplan-badge-cyan">
          SELECTED ROOM: {selectedRoom?.name?.toUpperCase() || selectedRoomName}
        </div>
      </div>

      {/* Main Floorplan Container */}
      <div className="floorplan-viewport">
        <div
          className="floorplan-image-wrapper"
          style={aspectRatio ? { aspectRatio: `${aspectRatio}` } : undefined}
        >
          <img
            src={currentImageSrc}
            alt={`Floorplan Level ${floor}`}
            className="floorplan-image"
            onLoad={(e) => {
              const { naturalWidth, naturalHeight } = e.currentTarget;
              if (naturalWidth && naturalHeight) {
                setAspectRatio(naturalWidth / naturalHeight);
              }
            }}
          />

          {/* Interactive / Dynamic Room Overlay */}
          {currentCoords && (
            <div
              style={{
                top: currentCoords.top,
                left: currentCoords.left,
                width: currentCoords.width,
                height: currentCoords.height,
              }}
              className="floorplan-room-highlight"
            />
          )}

          {/* Clickable hotspots for rooms on current floor */}
          {floorRooms.map((room) => {
            const coords = room.highlightCoordinates || roomCoordinates[room.id.toLowerCase()];
            if (!coords) return null;
            return (
              <button
                key={room.id}
                type="button"
                aria-label={`Select ${room.name}`}
                onClick={() => onSelectRoom?.(room.id)}
                style={{
                  top: coords.top,
                  left: coords.left,
                  width: coords.width,
                  height: coords.height,
                }}
                className="floorplan-hotspot-btn"
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
