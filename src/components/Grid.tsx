"use client";

import React from "react";
import { useGrid } from "../context/GridContext";
import Cell from "./Cell";

const ROWS = 100;
const COLS = 26; // A-Z

const Grid: React.FC = () => {
    const getColLabel = (index: number) => String.fromCharCode(65 + index);

    return (
        <div className="flex flex-col h-full overflow-hidden bg-white">
            {/* Formula Bar Placeholder (will Implement later) */}
            <div className="h-10 border-b flex items-center px-4 bg-gray-50">
                <FormulaBar />
            </div>

            <div className="flex-1 overflow-auto relative">
                <div
                    className="inline-block"
                    style={{
                        minWidth: `${(COLS + 1) * 128}px`,
                        minHeight: `${(ROWS + 1) * 32}px`
                    }}
                >
                    {/* Header Row */}
                    <div className="flex sticky top-0 z-30 bg-gray-100 border-b border-gray-300 h-8">
                        <div className="w-12 h-8 border-r border-gray-300 flex items-center justify-center text-xs font-bold text-gray-500 bg-gray-100 sticky left-0 z-40">
                            {/* Corner */}
                        </div>
                        {Array.from({ length: COLS }).map((_, i) => (
                            <div
                                key={i}
                                className="w-32 h-8 border-r border-gray-300 flex items-center justify-center text-xs font-bold text-gray-600 bg-gray-50"
                            >
                                {getColLabel(i)}
                            </div>
                        ))}
                    </div>

                    {/* Rows */}
                    {Array.from({ length: ROWS }).map((_, r) => (
                        <div key={r} className="flex h-8">
                            {/* Row Header */}
                            <div className="w-12 h-8 border-r border-b border-gray-300 flex items-center justify-center text-xs font-bold text-gray-500 bg-gray-50 sticky left-0 z-20">
                                {r + 1}
                            </div>
                            {/* Row Cells */}
                            {Array.from({ length: COLS }).map((_, c) => {
                                const coord = `${getColLabel(c)}${r + 1}`;
                                return <Cell key={coord} coord={coord} />;
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const FormulaBar: React.FC = () => {
    const { activeCell, gridData, updateCell, updateCellStyle } = useGrid();
    const currentCell = activeCell ? gridData[activeCell] : null;

    const [value, setValue] = React.useState(currentCell?.rawContent || "");

    React.useEffect(() => {
        setValue(currentCell?.rawContent || "");
    }, [currentCell?.rawContent, activeCell]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && activeCell) {
            updateCell(activeCell, value);
        }
    };

    const toggleBold = () => {
        if (activeCell) {
            updateCellStyle(activeCell, { bold: !currentCell?.styles?.bold });
        }
    };

    const toggleItalic = () => {
        if (activeCell) {
            updateCellStyle(activeCell, { italic: !currentCell?.styles?.italic });
        }
    };

    return (
        <div className="flex items-center w-full gap-2">
            <div className="w-16 h-7 border rounded bg-white flex items-center justify-center text-xs font-mono font-bold text-gray-700 shadow-sm border-gray-300">
                {activeCell || ""}
            </div>
            <div className="h-7 w-px bg-gray-300 mx-1" />
            <div className="flex gap-1">
                <button
                    onClick={toggleBold}
                    className={`w-8 h-7 flex items-center justify-center rounded border transition-colors ${currentCell?.styles?.bold ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700'}`}
                    title="Bold"
                >
                    <span className="font-bold">B</span>
                </button>
                <button
                    onClick={toggleItalic}
                    className={`w-8 h-7 flex items-center justify-center rounded border transition-colors ${currentCell?.styles?.italic ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700'}`}
                    title="Italic"
                >
                    <span className="italic">I</span>
                </button>
            </div>
            <div className="h-7 w-px bg-gray-300 mx-1" />
            <div className="flex-1 relative flex items-center">
                <span className="absolute left-2 text-gray-400 italic font-mono text-sm">fx</span>
                <input
                    className="w-full h-8 pl-8 pr-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm font-sans shadow-sm"
                    value={value}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter formula or value..."
                />
            </div>
        </div>
    );
};

export default Grid;
