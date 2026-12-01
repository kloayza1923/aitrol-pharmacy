from datetime import date

MEDICATIONS = [
    "Omeprazol 20 mg", "Losartán 50 mg", "Metformina 850 mg",
    "Amoxicilina 500 mg", "Atorvastatina 20 mg", "Paracetamol 500 mg",
]
SPECIALTIES = ["Medicina general", "Cardiología", "Gastroenterología", "Pediatría"]
DOCTORS = ["Dra. Ana Torres", "Dr. Carlos Paredes", "Dra. María Andrade", "Dr. Luis Cedeño"]


def indicators():
    rows = []
    dimensions = {
        "service": ["Laboratorio · Hematología", "Imágenes · Ecografía", "Procedimientos · Consulta"],
        "zone": ["Norte", "Centro", "Sur"],
        "specialty": SPECIALTIES,
        "diagnosis": ["Sistema digestivo", "Sistema circulatorio", "Endocrino"],
        "age": ["18–29", "30–44", "45–59", "60+"],
    }
    for dimension, labels in dimensions.items():
        for position, label in enumerate(labels):
            medication = MEDICATIONS[position % len(MEDICATIONS)]
            rows.append({
                "dimension": dimension, "label": label, "detail": medication,
                "count": 14 + position * 5, "frequency": 28 + position * 11,
                "value": round(96.5 + position * 42.75, 2),
            })
    for position, medication in enumerate(MEDICATIONS):
        rows.append({
            "dimension": "demand", "label": medication, "detail": "", "count": 32 - position * 2,
            "frequency": 75 - position * 6, "value": round(330 - position * 27.5, 2),
        })
    for position, doctor in enumerate(DOCTORS):
        rows.extend([
            {"dimension": "doctor", "label": doctor, "detail": MEDICATIONS[position], "count": 12 + position,
             "frequency": 22 + position * 4, "value": 140 + position * 31},
            {"dimension": "doctor_activity", "label": doctor, "detail": "", "count": 18 + position * 3,
             "prescriptions": 12 + position * 2, "frequency": 38 + position * 5, "value": 260 + position * 45},
        ])
    return rows


def cohorts():
    return [
        {"doctor_ruc": f"09900000{index}", "doctor_name": doctor, "specialty": SPECIALTIES[index],
         "insurance": ["Particular", "Humana", "Saludsa", "BMI"][index], "prescriptions": 14 + index * 3,
         "laboratory": 6 + index, "imaging": 3 + index, "procedures": 2 + index, "surgery": None}
        for index, doctor in enumerate(DOCTORS)
    ]


def trend(month: str, offset: float = 0):
    year, number = map(int, month.split("-"))
    last = year * 12 + number - 1
    rows = []
    for index in range(last - 5, last + 1):
        point_year, point_month = divmod(index, 12)
        rows.append({
            "period": f"{point_year:04d}-{point_month + 1:02d}", "patients": 18 + (index % 7) * 3,
            "frequency": round(42 + (index % 5) * 8 + offset, 2), "value": round(210 + (index % 6) * 37 + offset * 4, 2),
        })
    return rows


def validate_month(month: str) -> str:
    year, number = map(int, month.split("-"))
    if year < 2000 or number not in range(1, 13) or date(year, number, 1) > date.today().replace(day=1):
        raise ValueError("Selecciona un mes válido")
    return month
