import { useState } from "react";
import useEditableCells from "../hooks/useEditableCells.js";

const PREPLANT_FIELDS = ["Preplant1", "Preplant2", "Preplant3"];
const INCROP_FIELDS = ["Incrop1", "Incrop2", "Incrop3", "Incrop4", "Incrop5", "Incrop6"];

const inputValue = (value) => (
    Number.isFinite(value) ? String(value) : ""
);

const numberFromValue = (value) => (
    value === "" ? NaN : Number(value)
);

const formatCurrency = (value) => (
    Number.isFinite(value) ? `$${value.toFixed(2)}` : "N/A"
);

const PesticideTable = ({ data, rotationId }) => {
    const record = data?.record;
    const sourceId = record
        ? JSON.stringify([data.nutrientType, data.priceBasis, data.site, data.crop, record.Trt])
        : "unselected";
    const [customRowsBySource, setCustomRowsBySource] = useState({});
    const customRows = customRowsBySource[sourceId] ?? { preplant: [], incrop: [] };

    const getPesticides = (fields) => fields.flatMap((field) => {
        const name = record?.[field];
        if (!name) return [];

        return [{
            id: field,
            name,
            cost: record?.[`${field}costac`],
            rate: record?.[`${field}userate`],
        }];
    });
    const preplantPesticides = getPesticides(PREPLANT_FIELDS);
    const incropPesticides = getPesticides(INCROP_FIELDS);
    const pesticides = [...preplantPesticides, ...incropPesticides];

    const customDefaults = Object.fromEntries(
        [...customRows.preplant, ...customRows.incrop].flatMap((pesticide) => [
            [`${pesticide.id}-name`, pesticide.name],
            [`${pesticide.id}-cost`, pesticide.cost],
            [`${pesticide.id}-rate`, pesticide.rate],
            [`${pesticide.id}-acresUsed`, pesticide.acresUsed],
        ]),
    );
    const dataDefaults = Object.fromEntries(
        pesticides.flatMap((pesticide) => [
            [`${pesticide.id}-cost`, inputValue(pesticide.cost)],
            [`${pesticide.id}-rate`, inputValue(pesticide.rate)],
            [`${pesticide.id}-acresUsed`, "1"],
        ]),
    );
    const { values, updateCellNumber } = useEditableCells(
        rotationId,
        "pesticide-cost",
        sourceId,
        { ...dataDefaults, ...customDefaults },
    );

    const getCostPerAcre = (pesticide) => numberFromValue(values[`${pesticide.id}-cost`]);
    const getTotalCost = (pesticide) => {
        const costPerAcre = getCostPerAcre(pesticide);
        const acresUsed = numberFromValue(values[`${pesticide.id}-acresUsed`]);
        return Number.isFinite(costPerAcre) && Number.isFinite(acresUsed)
            ? costPerAcre * acresUsed
            : NaN;
    };
    const getSectionTotal = (sectionPesticides) => (
        sectionPesticides.reduce((total, pesticide) => {
            const cost = getTotalCost(pesticide);
            return Number.isFinite(cost) ? total + cost : total;
        }, 0)
    );

    const addPesticide = (section) => {
        setCustomRowsBySource((current) => {
            const sourceRows = current[sourceId] ?? { preplant: [], incrop: [] };
            const rowCount = sourceRows[section].length + 1;
            const rowId = `${sourceId}-${section}-custom-${rowCount}`;
            return {
                ...current,
                [sourceId]: {
                    ...sourceRows,
                    [section]: [
                        ...sourceRows[section],
                        { id: rowId, name: "", cost: "", rate: "", acresUsed: "1" },
                    ],
                },
            };
        });
    };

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

    const renderPesticideTable = (title, section, dataPesticides) => {
        const customPesticides = customRows[section];
        const sectionPesticides = [
            ...dataPesticides,
            ...customPesticides,
        ];

        return (
            <div>
                <h4>{title}</h4>
                <button type="button" onClick={() => addPesticide(section)}>
                    Add {title} Pesticide
                </button>
                <table>
                    <thead>
                        <tr>
                            <th>Pesticide</th>
                            <th>Application Rate</th>
                            <th>Cost ($/ac)</th>
                            <th>AC Used</th>
                            <th>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        {record ? (
                            sectionPesticides.length > 0 ? (
                                <>
                                    {dataPesticides.map((pesticide) => (
                                        <tr key={pesticide.id}>
                                            <td>{pesticide.name}</td>
                                            <td>{renderInput(`${pesticide.id}-rate`, `${pesticide.name} application rate`)}</td>
                                            <td>{renderInput(`${pesticide.id}-cost`, `${pesticide.name} cost per acre`)}</td>
                                            <td>{renderInput(`${pesticide.id}-acresUsed`, `${pesticide.name} acres used`)}</td>
                                            <td className="total">{formatCurrency(getTotalCost(pesticide))}</td>
                                        </tr>
                                    ))}
                                    {customPesticides.map((pesticide) => (
                                        <tr key={pesticide.id}>
                                            <td>
                                                <input
                                                    type="text"
                                                    value={values[`${pesticide.id}-name`] ?? ""}
                                                    onChange={(event) => updateCellNumber(`${pesticide.id}-name`, event.target.value)}
                                                    aria-label="Custom pesticide name"
                                                />
                                            </td>
                                            <td>{renderInput(`${pesticide.id}-rate`, "Custom pesticide application rate")}</td>
                                            <td>{renderInput(`${pesticide.id}-cost`, "Custom pesticide cost per acre")}</td>
                                            <td>{renderInput(`${pesticide.id}-acresUsed`, "Custom pesticide acres used")}</td>
                                            <td className="total">{formatCurrency(getTotalCost(pesticide))}</td>
                                        </tr>
                                    ))}
                                    <tr>
                                        <th scope="row" colSpan="4">Total {title} Pesticide Cost</th>
                                        <td className="total">{formatCurrency(getSectionTotal(sectionPesticides))}</td>
                                    </tr>
                                </>
                            ) : (
                                <tr>
                                    <td colSpan="5">No {title.toLowerCase()} pesticide data is available.</td>
                                </tr>
                            )
                        ) : (
                            <tr>
                                <td colSpan="5">Select a treatment to view pesticide costs.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div>
            {renderPesticideTable("Pre Plant", "preplant", preplantPesticides)}
            {renderPesticideTable("In-Crop", "incrop", incropPesticides)}
            {record && (
                <div>
                    <h4>Total Pesticide Cost</h4>
                    <strong>
                        {formatCurrency(
                            getSectionTotal([
                                ...preplantPesticides,
                                ...incropPesticides,
                                ...customRows.preplant,
                                ...customRows.incrop,
                            ]),
                        )}
                    </strong>
                </div>
            )}
        </div>
    );
};

export default PesticideTable;