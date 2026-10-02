import "./RoomMatrix.css";
import React from "react";
import type { RoomNode } from "../../types/digital-twin";

export interface RoomMatrixProps {
  rooms?: RoomNode[];
  floor?: string | number;
  selectedRoomId?: string;
  onSelectRoom?: (roomId: string) => void;
  onTogglePower?: (roomId: string) => void;
  onToggleHvac?: (roomId: string) => void;
  onToggleLock?: (roomId: string) => void;
}

export function RoomMatrix({
  rooms = [],
  floor,
  selectedRoomId,
  onSelectRoom,
  onTogglePower,
  onToggleHvac,
  onToggleLock,
}: RoomMatrixProps) {
  const displayedRooms =
    floor !== undefined
      ? rooms.filter(
          (room) => room.floor === undefined || String(room.floor) === String(floor)
        )
      : rooms;
  return (
    <section className="room-matrix-section">
      <div>
        <div className="room-matrix-title-wrapper">
          <span>//</span>
          <span>ROOM MATRIX</span>
        </div>
        <p className="room-matrix-subtitle">
          Active nodes overview and toggles
        </p>
      </div>

      <div className="room-matrix-list">
        {displayedRooms.length === 0 ? (
          <div className="text-[11px] font-mono text-slate-500 py-2 italic">
            NO ROOM NODES ON LEVEL {floor}
          </div>
        ) : (
          displayedRooms.map((room) => {
            const isSelected = selectedRoomId === room.id;
            const isUnlocked = room.lockStatus === "UNL";

            return (
              <div
                key={room.id}
                onClick={() => onSelectRoom?.(room.id)}
                className={`room-matrix-item ${isSelected ? "selected" : "unselected"}`}
              >
                <div className="room-matrix-info">
                  <div className="flex items-center gap-1.5">
                    <span className="room-matrix-room-name">
                      {room.name}
                    </span>
                    {room.floor !== undefined && (
                      <span className="room-matrix-floor-tag">
                        L{room.floor}
                      </span>
                    )}
                  </div>
                  <span className="room-matrix-room-status">
                    {room.status || "IDLE"}
                  </span>
                </div>

                <div className="room-matrix-actions">
                  {/* Power Toggle Badge */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePower?.(room.id);
                    }}
                    className={`room-matrix-badge-btn ${
                      room.powerActive !== false ? "active" : "inactive"
                    }`}
                  >
                    PO
                  </button>

                  {/* HVAC Toggle Badge */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleHvac?.(room.id);
                    }}
                    className={`room-matrix-badge-btn ${
                      room.hvacActive !== false ? "active" : "inactive"
                    }`}
                  >
                    HVAC
                  </button>

                  {/* Lock Status Badge */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLock?.(room.id);
                    }}
                    className={`room-matrix-badge-btn ${
                      isUnlocked ? "unlocked" : "locked"
                    }`}
                  >
                    {room.lockStatus || "LCK"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
