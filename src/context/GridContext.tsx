"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { GridData, CellData, DependencyGraph, CellStyles } from "../types";
import { getDependencies, evaluateBasicFormula, hasCircularDependency } from "../lib/engine";

interface GridContextType {
    gridData: GridData;
    activeCell: string | null;
    dependencyGraph: DependencyGraph;
    setActiveCell: (coord: string | null) => void;
    updateCell: (coord: string, content: string) => void;
    updateCellStyle: (coord: string, styles: CellStyles) => void;
}

const GridContext = createContext<GridContextType | undefined>(undefined);

export const GridProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [gridData, setGridData] = useState<GridData>({});
    const [activeCell, setActiveCell] = useState<string | null>(null);
    const [dependencyGraph, setDependencyGraph] = useState<DependencyGraph>({});

    const recalculateDependents = useCallback((
        coord: string,
        currentGridData: GridData,
        currentGraph: DependencyGraph,
        visited = new Set<string>()
    ): GridData => {
        if (visited.has(coord)) return currentGridData;
        visited.add(coord);

        let updatedData = { ...currentGridData };

        // Find all cells that depend on 'coord'
        const dependents = Object.keys(currentGraph).filter(key =>
            currentGraph[key].includes(coord)
        );

        for (const dependent of dependents) {
            const cell = updatedData[dependent];
            if (cell && cell.rawContent.startsWith("=")) {
                const newValue = evaluateBasicFormula(cell.rawContent, updatedData);
                if (cell.displayedValue !== newValue) {
                    updatedData[dependent] = { ...cell, displayedValue: newValue };
                    updatedData = recalculateDependents(dependent, updatedData, currentGraph, visited);
                }
            }
        }

        return updatedData;
    }, []);

    const updateCell = useCallback((coord: string, content: string) => {
        setGridData((prevData: GridData) => {
            const newDeps = getDependencies(content);

            // Update dependency graph
            setDependencyGraph((prevGraph: DependencyGraph) => {
                if (hasCircularDependency(coord, newDeps, prevGraph)) {
                    // If circular, we might want to flag it or prevent update
                    // For now, let's just not update the dependencies for this cell in the graph
                    // to prevent infinite loops during recalculation
                    return prevGraph;
                }
                return { ...prevGraph, [coord]: newDeps };
            });

            const displayedValue = content.startsWith("=")
                ? evaluateBasicFormula(content, prevData)
                : content;

            const newData = {
                ...prevData,
                [coord]: {
                    ...prevData[coord],
                    rawContent: content,
                    displayedValue,
                },
            };

            // Check if this cell is circular now (after graph update would have happened)
            // Actually, it's better to update the graph first or use the local newDeps

            return recalculateDependents(coord, newData, { ...dependencyGraph, [coord]: newDeps });
        });
    }, [dependencyGraph, recalculateDependents]);

    const updateCellStyle = useCallback((coord: string, styles: CellStyles) => {
        setGridData((prev: GridData) => ({
            ...prev,
            [coord]: {
                ...(prev[coord] || { rawContent: "", displayedValue: "" }),
                styles: { ...(prev[coord]?.styles || {}), ...styles },
            },
        }));
    }, []);

    const value = useMemo(() => ({
        gridData,
        activeCell,
        dependencyGraph,
        setActiveCell,
        updateCell,
        updateCellStyle,
    }), [gridData, activeCell, dependencyGraph, updateCell, updateCellStyle]);

    return <GridContext.Provider value={value}>{children}</GridContext.Provider>;
};

export const useGrid = () => {
    const context = useContext(GridContext);
    if (!context) throw new Error("useGrid must be used within a GridProvider");
    return context;
};
