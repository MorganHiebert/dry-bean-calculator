import useEditableCells from "../hooks/useEditableCells.js";

const formatValue = (value) => (
    Number.isFinite(value) ? value.toFixed(2) : "N/A"
);

const SeedCostTable = ({ data, rotationId }) => {
    const record = data?.record;
    const usesImperialUnits = record && "Seed rate (lb/ac)" in record;
    const unit = usesImperialUnits ? "lb" : "kg";
    const seedPrice = record?.[
        usesImperialUnits
            ? "SaskatchewanCosts.Seed Cost $lb"
            : "SaskatchewanCosts.Seed Cost $kg"
    ];
    const seedRate = record?.[
        usesImperialUnits ? "Seed rate (lb/ac)" : "Seed rate (kg/ac)"
    ];
    const defaultSeedPrice = Number.isFinite(seedPrice) ? String(seedPrice) : "";
    const defaultSeedRate = Number.isFinite(seedRate) ? String(seedRate) : "";
    const sourceId = record
        ? JSON.stringify([data.nutrientType, data.priceBasis, data.site, data.crop, record.Trt])
        : "unselected";
    const { values, updateCellNumber } = useEditableCells(rotationId, "seed-cost", sourceId, {
        seedPrice: defaultSeedPrice,
        seedRate: defaultSeedRate,
        acresUsed: "1",
    });

    const seedPriceNumber = values.seedPrice === ""
        ? NaN
        : Number(values.seedPrice);
    const seedRateNumber = values.seedRate === ""
        ? NaN
        : Number(values.seedRate);
    const totalPerAcre = seedPriceNumber * seedRateNumber;
    const acresUsed = values.acresUsed === ""
        ? NaN
        : Number(values.acresUsed);
    const totalCost = totalPerAcre * acresUsed;

    return (
        <div>
            <table>
                <thead>
                    <tr>
                        <th>Crop</th>
                        <th>Seed Price ($/{unit})</th>
                        <th>Seed Rate ({unit}/ac)</th>
                        <th>Total ($/ac)</th>
                        <th>Acres Used</th>
                        <th>Total Cost</th>
                    </tr>
                </thead>
                <tbody>
                    {record && (
                        <tr>
                            <td>{record.Crop}</td>
                            <td>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={values.seedPrice}
                                    onChange={(event) => updateCellNumber("seedPrice", event.target.value)}
                                    aria-label={`Seed price per ${unit}`}
                                />
                            </td>
                            <td>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={values.seedRate}
                                    onChange={(event) => updateCellNumber("seedRate", event.target.value)}
                                    aria-label={`Seed rate per acre in ${unit}`}
                                />
                            </td>
                            <td>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={values.acresUsed}
                                    onChange={(event) => updateCellNumber("acresUsed", event.target.value)}
                                    aria-label="Seed cost acres used"
                                />
                            </td>
                            <td className="total">${formatValue(totalPerAcre)}</td>
                            <td className="total">${formatValue(totalCost)}</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default SeedCostTable;