const PharmacyChartChoice = ({ label, allLabel, options, value, onChange }) => (
    <label className="dn-pharmacy-field">
        <span>{label}</span>
        <select value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="">{allLabel}</option>
            {options.map((option) => <option key={option}>{option}</option>)}
        </select>
    </label>
);

export default PharmacyChartChoice;
