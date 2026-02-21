import { GridData, DependencyGraph } from "../types";

/**
 * Checks for circular dependencies in the graph using DFS.
 */
export function hasCircularDependency(
    dependent: string,
    dependencies: string[],
    dependencyGraph: DependencyGraph
): boolean {
    const visited = new Set<string>();
    const stack = new Set<string>();

    function visit(cell: string): boolean {
        if (stack.has(cell)) return true; // Circular dependency detected
        if (visited.has(cell)) return false;

        visited.add(cell);
        stack.add(cell);

        const deps = dependencyGraph[cell] || [];
        // For the initial cell, we use the passed dependencies
        const nextDeps = cell === dependent ? dependencies : deps;

        for (const dep of nextDeps) {
            if (visit(dep)) return true;
        }

        stack.delete(cell);
        return false;
    }

    return visit(dependent);
}

/**
 * Parses raw content to find cell references (e.g., A1, B12).
 */
export function getDependencies(content: string): string[] {
    if (!content.startsWith("=")) return [];

    const dependencies = new Set<string>();

    // Individual cell references
    const refs = content.match(/[A-Z]+[0-9]+/g) || [];
    refs.forEach(ref => dependencies.add(ref));

    // Range cell references (already covered by the above regex, but let's be explicit if needed)
    // Actually, [A-Z]+[0-9]+ matches A1 and A5 in SUM(A1:A5).
    // However, A2, A3, A4 are NOT in the raw string. We need to expand ranges.

    const rangeRegex = /(?:SUM|AVG)\(([A-Z]+[0-9]+):([A-Z]+[0-9]+)\)/gi;
    let match;
    while ((match = rangeRegex.exec(content)) !== null) {
        const [_, start, end] = match;
        const rangeCells = getRangeCells(start, end);
        rangeCells.forEach(cell => dependencies.add(cell));
    }

    return Array.from(dependencies);
}

/**
 * Evaulates basic arithmetic formulas.
 */
export function evaluateBasicFormula(
    formula: string,
    gridData: GridData
): string {
    try {
        let expression = formula.substring(1); // Remove "="

        // Replace functions SUM/AVG FIRST
        expression = handleRangeFunctions(expression, gridData);

        // Replace individual cell references with their displayed values
        const cellRefs = expression.match(/[A-Z]+[0-9]+/g) || [];

        for (const ref of cellRefs) {
            const val = gridData[ref]?.displayedValue || "0";
            // Ensure numeric value or 0
            const numericVal = isNaN(Number(val)) ? 0 : Number(val);
            expression = expression.replace(new RegExp(`\\b${ref}\\b`, "g"), numericVal.toString());
        }

        // Using Function as a simple evaluator (alternative to eval)
        // In a real production app, use a proper math parser for security
        const result = new Function(`return ${expression}`)();
        return String(result);
    } catch (error) {
        return "#ERROR!";
    }
}

function handleRangeFunctions(expression: string, gridData: GridData): string {
    // SUM(A1:A5)
    const sumRegex = /SUM\(([A-Z]+[0-9]+):([A-Z]+[0-9]+)\)/gi;
    expression = expression.replace(sumRegex, (_, start, end) => {
        const range = getRangeCells(start, end);
        const sum = range.reduce((acc, ref) => {
            const val = Number(gridData[ref]?.displayedValue) || 0;
            return acc + val;
        }, 0);
        return sum.toString();
    });

    // AVG(A1:A5)
    const avgRegex = /AVG\(([A-Z]+[0-9]+):([A-Z]+[0-9]+)\)/gi;
    expression = expression.replace(avgRegex, (_, start, end) => {
        const range = getRangeCells(start, end);
        const sum = range.reduce((acc, ref) => {
            const val = Number(gridData[ref]?.displayedValue) || 0;
            return acc + val;
        }, 0);
        return (sum / range.length).toString();
    });

    return expression;
}

function getRangeCells(start: string, end: string): string[] {
    const startCol = start.match(/[A-Z]+/)?.[0] || "";
    const startRow = parseInt(start.match(/[0-9]+/)?.[0] || "0");
    const endCol = end.match(/[A-Z]+/)?.[0] || "";
    const endRow = parseInt(end.match(/[0-9]+/)?.[0] || "0");

    const startColCode = startCol.charCodeAt(0);
    const endColCode = endCol.charCodeAt(0);

    const cells = [];
    for (let col = Math.min(startColCode, endColCode); col <= Math.max(startColCode, endColCode); col++) {
        for (let row = Math.min(startRow, endRow); row <= Math.max(startRow, endRow); row++) {
            cells.push(`${String.fromCharCode(col)}${row}`);
        }
    }
    return cells;
}
