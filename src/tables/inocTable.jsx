import useEditableCells from "../hooks/useEditableCells.js";

const HECTARES_TO_ACRES = 2.47105381467;

const formatCurrency = (value) => (
    Number.isFinite(value) ? `$${value.toFixed(2)}` : "N/A"
);

const numberFromValue = (value) => (
    value === "" ? NaN : Number(value)
);

const InocTable = ({ data, rotationId }) => {
    const record = data?.record;
    const sourceId = record
        ? JSON.stringify([data.nutrientType, data.priceBasis, data.site, data.crop, record.Trt])
        : "unselected";
    const costPerHectare = record?.["Inoculation Cost"];
    const defaultPrice = Number.isFinite(costPerHectare)
        ? String(costPerHectare / HECTARES_TO_ACRES)
        : "";
    const { values, updateCellNumber } = useEditableCells(
        rotationId,
        "inoculant-cost",
        sourceId,
        {
            pricePerAcre: defaultPrice,
            acresUsed: "1",
        },
    );

    const pricePerAcre = numberFromValue(values.pricePerAcre);
    const acresUsed = numberFromValue(values.acresUsed);
    const totalCost = Number.isFinite(pricePerAcre) && Number.isFinite(acresUsed)
        ? pricePerAcre * acresUsed
        : NaN;

    return (
        <table>
            <thead>
                <tr>
                    <th>Inoculant</th>
                    <th>Price ($/ac)</th>
                    <th>AC Used</th>
                    <th>Total Cost</th>
                </tr>
            </thead>
            <tbody>
                {record ? (
                    <tr>
                        <td>{record.inoc > 0 ? "Inoculant" : "No Inoculant"}</td>
                        <td>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={values.pricePerAcre}
                                onChange={(event) => updateCellNumber("pricePerAcre", event.target.value)}
                                aria-label="Inoculant price per acre"
                            />
                        </td>
                        <td>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={values.acresUsed}
                                onChange={(event) => updateCellNumber("acresUsed", event.target.value)}
                                aria-label="Inoculant acres used"
                            />
                        </td>
                        <td className="total">{formatCurrency(totalCost)}</td>
                    </tr>
                ) : (
                    <tr>
                        <td colSpan="4">Select a treatment to view inoculant costs.</td>
                    </tr>
                )}
            </tbody>
        </table>
    );
};

export default InocTable;