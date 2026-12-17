import useEditableCellsContext from "../context/useEditableCellsContext.js";

const useEditableCells = (rotationId, tableId, sourceId, defaults) => {
    const { cellsByRotation, updateCellNumber } = useEditableCellsContext();
    const sourceEdits = cellsByRotation[rotationId]?.[tableId]?.[sourceId] ?? {};
    const values = { ...defaults, ...sourceEdits };

    const update = (cell, value) => {
        updateCellNumber(rotationId, tableId, sourceId, cell, value);
    };

    return { values, updateCellNumber: update };
};

export const useResetEditableCells = (rotationId) => {
    const { resetRotation } = useEditableCellsContext();
    return () => resetRotation(rotationId);
};

export default useEditableCells;
