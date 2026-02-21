"use client";

import React, { memo, useState, useEffect, useRef } from "react";
import { useGrid } from "../context/GridContext";

interface CellProps {
    coord: string;
}

const Cell: React.FC<CellProps> = memo(({ coord }) => {
    const { gridData, activeCell, setActiveCell, updateCell } = useGrid();
    const cellData = gridData[coord];
    const isActive = activeCell === coord;
    const [isEditing, setIsEditing] = useState(false);
    const [localValue, setLocalValue] = useState(cellData?.rawContent || "");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isEditing) {
            setLocalValue(cellData?.rawContent || "");
        }
    }, [cellData?.rawContent, isEditing]);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isEditing]);

    const handleDoubleClick = () => {
        setIsEditing(true);
    };

    const handleBlur = () => {
        setIsEditing(false);
        updateCell(coord, localValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            setIsEditing(false);
            updateCell(coord, localValue);
            // Move to next row
            const col = coord.match(/[A-Z]+/)?.[0] || "";
            const row = parseInt(coord.match(/[0-9]+/)?.[0] || "0");
            setActiveCell(`${col}${row + 1}`);
        } else if (e.key === "Escape") {
            setLocalValue(cellData?.rawContent || "");
            setIsEditing(false);
        }
    };

    const cellStyles = {
        fontWeight: cellData?.styles?.bold ? "bold" : "normal",
        fontStyle: cellData?.styles?.italic ? "italic" : "normal",
    };

    return (
        <div
            className={`
        relative h-8 w-32 border-r border-b border-gray-200 flex items-center px-2 select-none cursor-cell
        ${isActive ? "ring-2 ring-emerald-600 z-10" : ""}
      `}
            onClick={() => setActiveCell(coord)}
            onDoubleClick={handleDoubleClick}
            style={cellStyles}
        >
            {isEditing ? (
                <input
                    ref={inputRef}
                    className="absolute inset-0 w-full h-full px-2 outline-none border-none z-20"
                    value={localValue}
                    onChange={(e) => setLocalValue(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                />
            ) : (
                <span className="truncate w-full h-6 overflow-hidden">
                    {cellData?.displayedValue || ""}
                </span>
            )}
        </div>
    );
});

Cell.displayName = "Cell";

export default Cell;
