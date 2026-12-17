import { useContext } from "react";
import EditableCellsContext from "./EditableCellsContext.js";

const useEditableCellsContext = () => {
    const context = useContext(EditableCellsContext);
    if (!context) {
        throw new Error("EditableCellsProvider is required to use editable cell values.");
    }

    return context;
};

export default useEditableCellsContext;
