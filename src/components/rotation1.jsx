import { useState } from 'react';
import RotationSelector from '../data/RotationSelector.jsx';
import { useResetEditableCells } from '../hooks/useEditableCells.js';
import SeedCostTable from '../tables/seedCostTable.jsx';
import MachineryTable from '../tables/machineryTable.jsx';
import FertilizerTable from '../tables/fertilizerTable.jsx';
import InocTable from '../tables/inocTable.jsx';
import PesticideTable from '../tables/pesticideTable.jsx';
import OtherCostsTable from '../tables/otherCostsTable.jsx';

const Rotation1 = () => {
    const [selectedData, setSelectedData] = useState(null);
    const resetToDefaults = useResetEditableCells("rotation1");

    return (
        <>
            <h2>Rotation 1 Selector</h2>
            <button type="button" class={"reset"} onClick={resetToDefaults}>Reset to defaults</button>
            <RotationSelector onSelectionChange={setSelectedData} />
            <h3>Seed Cost Table</h3>
            <SeedCostTable data={selectedData} rotationId="rotation1" />
            <h3>Fertilizer Cost Table</h3>
            <FertilizerTable data={selectedData} rotationId="rotation1" />
            <h3>Inoculant Cost Table</h3>
            <InocTable data={selectedData} rotationId="rotation1" />            
            <h3>Pesticide Cost Table</h3>
            <PesticideTable data={selectedData} rotationId="rotation1" />
            <h3>Machinery Cost Table</h3>
            <MachineryTable data={selectedData} rotationId="rotation1" />
            <h3>Other Costs Table</h3>
            <OtherCostsTable data={selectedData} rotationId="rotation1" />

        </>
    );
};

export default Rotation1;
