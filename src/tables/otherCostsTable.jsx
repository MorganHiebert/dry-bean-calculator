import useEditableCells from "../hooks/useEditableCells.js";

const OTHER_COSTS = [
    { id: "storage", label: "Storage", key: "Storage" },
    { id: "landTax", label: "Land Tax", key: "Land Taxes" },
    { id: "drying", label: "Drying", key: "Drying and Other costs" },
    { id: "interest", label: "Interest", key: "Interest" },
];

const inputValue = (value) => (
    Number.isFinite(value) ? String(value) : ""
);

const numberFromValue = (value) => (
    value === "" ? NaN : Number(value)
);

const formatCurrency = (value) => (
    Number.isFinite(value) ? `$${value.toFixed(2)}` : "N/A"
);

const OtherCostsTable = ({ data, rotationId }) => {
    const record = data?.record;
    const sourceId = record
        ? JSON.stringify([data.nutrientType, data.priceBasis, data.site, data.crop, record.Trt])
        : "unselected";
    const defaults = Object.fromEntries(
        OTHER_COSTS.flatMap((cost) => [
            [`${cost.id}-cost`, inputValue(record?.[cost.key])],
            [`${cost.id}-acresUsed`, "1"],
        ]),
    );
    const { values, updateCellNumber } = useEditableCells(
        rotationId,
        "other-costs",
        sourceId,
        defaults,
    );

    const getTotalCost = (cost) => {
        const costPerAcre = numberFromValue(values[`${cost.id}-cost`]);
        const acresUsed = numberFromValue(values[`${cost.id}-acresUsed`]);
        return Number.isFinite(costPerAcre) && Number.isFinite(acresUsed)
            ? costPerAcre * acresUsed
            : NaN;
    };
    const totalCost = OTHER_COSTS.reduce((total, cost) => {
        const costTotal = getTotalCost(cost);
        return Number.isFinite(costTotal) ? total + costTotal : total;
    }, 0);

    const renderInput = (key, label) => (
        <input
            type="number"
            min="0"
            step="0.01"
            value={values[key]}
            onChange={(event) => updateCellNumber(key, event.target.value)}
            aria-label={label}
        />
    );

    return (
        <table>
            <thead>
                <tr>
                    <th>Other Cost</th>
                    <th>Cost ($/ac)</th>
                    <th>AC Used</th>
                    <th>Total Cost</th>
                </tr>
            </thead>
            <tbody>
                {record ? (
                    <>
                        {OTHER_COSTS.map((cost) => (
                            <tr key={cost.id}>
                                <td>{cost.label}</td>
                                <td>
                                    {renderInput(
                                        `${cost.id}-cost`,
                                        `${cost.label} cost per acre`,
                                    )}
                                </td>
                                <td>
                                    {renderInput(
                                        `${cost.id}-acresUsed`,
                                        `${cost.label} acres used`,
                                    )}
                                </td>
                                <td className="total">{formatCurrency(getTotalCost(cost))}</td>
                            </tr>
                        ))}
                        <tr>
                            <th scope="row" colSpan="3">Total Other Costs</th>
                            <td className="total">{formatCurrency(totalCost)}</td>
                        </tr>
                    </>
                ) : (
                    <tr>
                        <td colSpan="4">Select a treatment to view other costs.</td>
                    </tr>
                )}
            </tbody>
        </table>
    );
};

export default OtherCostsTable;
