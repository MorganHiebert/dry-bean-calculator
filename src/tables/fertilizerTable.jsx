import useEditableCells from "../hooks/useEditableCells.js";

const KG_TO_LB = 2.20462262185;
const HECTARES_TO_ACRES = 2.47105381467;

const NUTRIENTS = [
    { id: "N", label: "Nitrogen (N)", rateKey: "N app (kg/ha)", priceKey: "SaskatchewanCosts.N cost $kg" },
    { id: "P", label: "Phosphorus (P)", rateKey: "P app (kg/ha)", priceKey: "SaskatchewanCosts.P cost $kg" },
];

const inputValue = (value) => (
    Number.isFinite(value) ? (value === 0 ? "0.00" : String(value)) : ""
);

const numberFromValue = (value) => (
    value === "" ? NaN : Number(value)
);

const formatCurrency = (value) => (
    Number.isFinite(value) ? `$${value.toFixed(2)}` : "N/A"
);

const toPoundsPerAcre = (kilogramsPerHectare) => (
    kilogramsPerHectare * KG_TO_LB / HECTARES_TO_ACRES
);

const toDollarsPerPound = (dollarsPerKilogram) => (
    dollarsPerKilogram / KG_TO_LB
);

const FertilizerTable = ({ data, rotationId }) => {
    const record = data?.record;
    const nutrients = data?.nutrientType === "P"
        ? [...NUTRIENTS.filter((nutrient) => nutrient.id === "P"), ...NUTRIENTS.filter((nutrient) => nutrient.id === "N")]
        : NUTRIENTS;
    const sourceId = record
        ? JSON.stringify([data.nutrientType, data.priceBasis, data.site, data.crop, record.Trt])
        : "unselected";
    const defaults = Object.fromEntries(
        nutrients.flatMap((nutrient) => [
            [`${nutrient.id}-rate`, inputValue(toPoundsPerAcre(record?.[nutrient.rateKey]))],
            [`${nutrient.id}-price`, inputValue(toDollarsPerPound(record?.[nutrient.priceKey]))],
            [`${nutrient.id}-acresUsed`, "1"],
        ]),
    );
    const { values, updateCellNumber } = useEditableCells(
        rotationId,
        "fertilizer-cost",
        sourceId,
        defaults,
    );

    const getCostPerAcre = (nutrient) => (
        numberFromValue(values[`${nutrient.id}-rate`])
        * numberFromValue(values[`${nutrient.id}-price`])
    );
    const getTotalCost = (nutrient) => (
        getCostPerAcre(nutrient)
        * numberFromValue(values[`${nutrient.id}-acresUsed`])
    );
    const totalCost = nutrients.reduce((total, nutrient) => total + getTotalCost(nutrient), 0);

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
                    <th>Fertilizer</th>
                    <th>Application Rate (lb/ac)</th>
                    <th>Cost ($/lb)</th>
                    <th>Acres Used</th>
                    <th>Cost ($/ac)</th>
                    <th>Total Cost</th>
                </tr>
            </thead>
            <tbody>
                {record ? (
                    <>
                        {nutrients.map((nutrient) => (
                            <tr key={nutrient.id}>
                                <td>{nutrient.label}</td>
                                <td>
                                    {renderInput(
                                        `${nutrient.id}-rate`,
                                        `${nutrient.label} application rate in pounds per acre`,
                                    )}
                                </td>
                                <td>
                                    {renderInput(
                                        `${nutrient.id}-price`,
                                        `${nutrient.label} cost per pound`,
                                    )}
                                </td>
                                <td>
                                    {renderInput(
                                        `${nutrient.id}-acresUsed`,
                                        `${nutrient.label} acres used`,
                                    )}
                                </td>
                                <td className="total">{formatCurrency(getCostPerAcre(nutrient))}</td>
                                <td className="total">{formatCurrency(getTotalCost(nutrient))}</td>
                            </tr>
                        ))}
                        <tr>
                            <th scope="row" colSpan="5">Total Fertilizer Cost</th>
                            <td className="total">{formatCurrency(totalCost)}</td>
                        </tr>
                    </>
                ) : (
                    <tr>
                        <td colSpan="6">Select a treatment to view fertilizer costs.</td>
                    </tr>
                )}
            </tbody>
        </table>
    );
};

export default FertilizerTable;
