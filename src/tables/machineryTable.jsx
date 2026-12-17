import machineryCosts from "../data/machinery_costs.json";
import useEditableCells from "../hooks/useEditableCells.js";

const MACHINERY_TYPES = [
    { id: "seeding", label: "Seeding Machinery", costKey: "Seeding Machinery" },
    { id: "harvest", label: "Harvest Machinery", costKey: "Harvest Machinery" },
    { id: "pesticide", label: "Pesticide Machinery", costKey: "Pesticide Machinery" },
];

const OTHER_MACHINERY_COSTS = [
    { id: "depreciation", label: "Machinery Depreciation", costKey: "machineryDepreciation" },
    { id: "investment", label: "Machinery Investment", costKey: "machineryInvestment" },
    { id: "interest", label: "Interest", costKey: "interest" },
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

const getDefaultPasses = (record, nutrientType, machinery) => {
    if (machinery.id !== "pesticide") {
        return 1;
    }

    const prefix = `${nutrientType} Machinery Sum.`;
    const applicationKeys = nutrientType === "N"
        ? [
            `${prefix}Number of Pre-seed Pesticide Applications`,
            `${prefix}Number of Pesticide applications`,
        ]
        : [
            `${prefix}Number of Pre-seed Pesticide Applications`,
            `${prefix}Number of In-crop Pesticide applications`,
        ];
    const applicationCounts = applicationKeys
        .map((key) => record?.[key])
        .filter(Number.isFinite);

    return applicationCounts.length > 0
        ? applicationCounts.reduce((total, count) => total + count, 0)
        : 1;
};

const MachineryTable = ({ data, rotationId }) => {
    const record = data?.record;
    const crop = record?.Crop;
    const priceBasis = data?.priceBasis;
    const costs = machineryCosts[priceBasis]?.[crop];
    const rates = machineryCosts.machineryRates[priceBasis];
    const recordCostPrefix = `${data?.nutrientType} Machinery Sum.`;
    const sourceId = record
        ? JSON.stringify([data.nutrientType, priceBasis, data.site, crop, record.Trt])
        : "unselected";

    const defaults = Object.fromEntries(
        MACHINERY_TYPES.flatMap((machinery) => {
            const rate = rates?.[machinery.id];
            return [
                [`${machinery.id}-fixedCost`, inputValue(rate?.fixedCost)],
                [`${machinery.id}-repair`, inputValue(costs?.repair)],
                [`${machinery.id}-fuel`, inputValue(costs?.fuel)],
                [`${machinery.id}-labour`, inputValue(costs?.labour)],
                [`${machinery.id}-workRate`, inputValue(rate?.workRate)],
                [`${machinery.id}-passes`, inputValue(getDefaultPasses(record, data?.nutrientType, machinery))],
                [`${machinery.id}-acresUsed`, "1"],
            ];
        }),
    );
    const { values, updateCellNumber } = useEditableCells(
        rotationId,
        "machinery",
        sourceId,
        defaults,
    );
    const otherCostDefaults = Object.fromEntries(
        OTHER_MACHINERY_COSTS.flatMap((cost) => (
            MACHINERY_TYPES.map((machinery) => [
                `${cost.id}-${machinery.id}`,
                inputValue(costs?.[cost.costKey]),
            ])
        )),
    );
    const {
        values: otherCostValues,
        updateCellNumber: updateOtherCostCellNumber,
    } = useEditableCells(
        rotationId,
        "machinery-other-costs",
        sourceId,
        otherCostDefaults,
    );

    const renderInput = (key, label) => (
        <input
            type="number"
            step="0.01"
            value={values[key]}
            onChange={(event) => updateCellNumber(key, event.target.value)}
            aria-label={label}
        />
    );
    const renderOtherCostInput = (key, label) => (
        <input
            type="number"
            step="0.01"
            value={otherCostValues[key]}
            onChange={(event) => updateOtherCostCellNumber(key, event.target.value)}
            aria-label={label}
        />
    );
    const getOtherCostTotal = (machinery) => {
        const valuesForMachinery = OTHER_MACHINERY_COSTS.map((cost) => (
            numberFromValue(otherCostValues[`${cost.id}-${machinery.id}`])
        ));

        return valuesForMachinery.every(Number.isFinite)
            ? valuesForMachinery.reduce((total, value) => total + value, 0)
            : NaN;
    };

    const getCalculations = (machinery) => {
        const fixedCost = numberFromValue(values[`${machinery.id}-fixedCost`]);
        const repair = numberFromValue(values[`${machinery.id}-repair`]);
        const fuel = numberFromValue(values[`${machinery.id}-fuel`]);
        const labour = numberFromValue(values[`${machinery.id}-labour`]);
        const workRate = numberFromValue(values[`${machinery.id}-workRate`]);
        const passes = numberFromValue(values[`${machinery.id}-passes`]);
        const acresUsed = numberFromValue(values[`${machinery.id}-acresUsed`]);
        const costPerAcre = [fixedCost, repair, fuel, labour, workRate].every(Number.isFinite)
            && workRate !== 0
            ? (fixedCost + repair + fuel + labour) / workRate
            : record?.[`${recordCostPrefix}${machinery.costKey}`];
        const total = Number.isFinite(costPerAcre)
            && Number.isFinite(passes)
            && Number.isFinite(acresUsed)
            ? costPerAcre * passes * acresUsed
            : NaN;

        return { costPerAcre, total };
    };
    const getGrandTotal = () => {
        const totals = MACHINERY_TYPES.flatMap((machinery) => [
            getCalculations(machinery).total,
            getOtherCostTotal(machinery),
        ]);

        return totals.every(Number.isFinite)
            ? totals.reduce((total, value) => total + value, 0)
            : NaN;
    };

    return (
        <div>
            <table>
                <thead>
                    <tr>
                        <th>Machinery</th>
                        <th>Fixed Cost ($/hr)</th>
                        <th>Repair Cost ($/hr)</th>
                        <th>Fuel Cost ($/hr)</th>
                        <th>Labour ($/hr)</th>
                        <th>Work Rate (ac/hr)</th>
                        <th>Cost ($/ac)</th>
                        <th># of Passes</th>
                        <th>Acres Used</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {record && costs ? (
                        MACHINERY_TYPES.map((machinery) => {
                            const { costPerAcre, total } = getCalculations(machinery);
                            return (
                                <tr key={machinery.id}>
                                    <td>{machinery.label}</td>
                                    <td>{renderInput(`${machinery.id}-fixedCost`, `${machinery.label} fixed cost`)}</td>
                                    <td>{renderInput(`${machinery.id}-repair`, `${machinery.label} repair cost`)}</td>
                                    <td>{renderInput(`${machinery.id}-fuel`, `${machinery.label} fuel cost`)}</td>
                                    <td>{renderInput(`${machinery.id}-labour`, `${machinery.label} labour cost`)}</td>
                                    <td>{renderInput(`${machinery.id}-workRate`, `${machinery.label} work rate`)}</td>
                                    <td>
                                        {Number.isFinite(costPerAcre)
                                            ? formatCurrency(costPerAcre)
                                            : "N/A"}
                                    </td>
                                    <td>{renderInput(`${machinery.id}-passes`, `${machinery.label} number of passes`)}</td>
                                    <td>{renderInput(`${machinery.id}-acresUsed`, `${machinery.label} acres used`)}</td>
                                    <td className="total">{formatCurrency(total)}</td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan="10">No machinery costs are available for this crop and year.</td>
                        </tr>
                    )}
                </tbody>
            </table>

            {record && costs && (
                <>
                    <h3>Other Machinery Costs</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Cost</th>
                                {MACHINERY_TYPES.map((machinery) => (
                                    <th key={machinery.id}>{machinery.label}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {OTHER_MACHINERY_COSTS.map((cost) => (
                                <tr key={cost.id}>
                                    <td>{cost.label}</td>
                                    {MACHINERY_TYPES.map((machinery) => {
                                        const key = `${cost.id}-${machinery.id}`;
                                        return (
                                            <td key={machinery.id}>
                                                {renderOtherCostInput(
                                                    key,
                                                    `${cost.label} for ${machinery.label}`,
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                            <tr>
                                <th scope="row">Total</th>
                                {MACHINERY_TYPES.map((machinery) => (
                                    <td className="total" key={machinery.id}>
                                        {formatCurrency(getOtherCostTotal(machinery))}
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                    <section>
                        <h3>Machinery Grand Total</h3>
                        <p><strong>{formatCurrency(getGrandTotal())}</strong></p>
                    </section>
                </>
            )}
        </div>
    );
};

export default MachineryTable;
