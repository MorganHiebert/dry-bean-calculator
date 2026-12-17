import { useState } from "react";
import EditableCellsContext from "./EditableCellsContext.js";

const EditableCellsProvider = ({ children }) => {
    const [cellsByRotation, setCellsByRotation] = useState({});

    const updateCellNumber = (rotationId, tableId, sourceId, cell, value) => {
        setCellsByRotation((current) => ({
            ...current,
            [rotationId]: {
                ...current[rotationId],
                [tableId]: {
                    ...current[rotationId]?.[tableId],
                    [sourceId]: {
                        ...current[rotationId]?.[tableId]?.[sourceId],
                        [cell]: value,
                    },
                },
            },
        }));
    };

    const resetRotation = (rotationId) => {
        setCellsByRotation((current) => {
            if (!current[rotationId]) {
                return current;
            }

            const next = { ...current };
            delete next[rotationId];
            return next;
        });
    };

    return (
        <EditableCellsContext.Provider value={{ cellsByRotation, updateCellNumber, resetRotation }}>
            {children}
        </EditableCellsContext.Provider>
    );
};

export default EditableCellsProvider;
