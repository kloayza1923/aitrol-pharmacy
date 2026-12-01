import { getPharmacyTrendMonths } from './pharmacyTrendPeriod.js';

export const pharmacyDemoEndMonth = '2026-11';
const demoPeriods = getPharmacyTrendMonths(pharmacyDemoEndMonth);

const specialties = [
    'Medicina General', 'Medicina Familiar', 'Medicina Interna', 'Pediatría',
    'Cardiología', 'Endocrinología', 'Gastroenterología', 'Neumología',
    'Neurología', 'Nefrología', 'Hematología', 'Oncología Clínica',
    'Dermatología', 'Reumatología', 'Infectología', 'Alergología',
    'Geriatría', 'Psiquiatría', 'Medicina del Deporte', 'Medicina Física y Rehabilitación',
    'Ginecología y Obstetricia', 'Urología', 'Oftalmología', 'Otorrinolaringología',
    'Traumatología y Ortopedia', 'Cirugía General', 'Cirugía Cardiovascular', 'Cirugía Torácica',
    'Cirugía Pediátrica', 'Cirugía Plástica', 'Angiología y Cirugía Vascular', 'Neurocirugía',
    'Coloproctología', 'Anestesiología', 'Medicina Intensiva', 'Medicina de Emergencias',
    'Medicina Ocupacional', 'Medicina Paliativa', 'Neonatología', 'Genética Médica',
];
const zones = ['Guayaquil', 'Quito', 'Cuenca', 'Manta'];
const insurers = ['Ecuasanitas', 'Humana S.A.', 'Saludsa', 'Confiamed', 'BMI', 'Inmedical'];
const teamNames = [
    ['Juan Sanches Mora', 'Lucía Andrade León'],
    ['Jesús Rodríguez Cedeño', 'Diana Paredes Gil'],
    ['Adrián Mendoza Ruiz', 'Carla Rosales Paz'],
    ['María Fernanda Castro Vega', 'Andrés Guerrero Soto'],
    ['Gabriel Zambrano Vera', 'Natalia Peña Ríos'],
    ['Valeria Ponce León', 'Elena Carvajal Díaz'],
    ['Diego Herrera Salas', 'Javier Acosta Luna'],
    ['Ana Lucía Torres Rojas', 'Daniela Chicaiza Vera'],
    ['Carlos Andrés Mena Ortiz', 'Mateo Jiménez Roca'],
    ['Sofía Cabrera Lara', 'Camila Quintero Ruiz'],
    ['Jorge Villacís Díaz', 'Alejandra Navas Ríos'],
    ['Isabel Cárdenas Flores', 'Bruno Jaramillo Paz'],
    ['Miguel Ángel Rosero Cruz', 'Gabriela Soria León'],
    ['Paula Molina Ruiz', 'José Luis Viteri Mora'],
    ['Rafael Salazar Pino', 'Sara Pacheco Vera'],
    ['Daniela Márquez Soto', 'Pablo Coello Díaz'],
    ['Joaquín Méndez Rivas', 'Mónica Farfán Solís'],
    ['Andrea Barros Romero', 'Ricardo Loor Gil'],
    ['Luis Felipe Guzmán Paz', 'Verónica Galarza Arias'],
    ['Carolina Salinas Solís', 'Kevin Riofrío Soto'],
    ['Tomás Vásquez Gil', 'Marta Bolaños Lara'],
    ['Luciana Benítez Mora', 'Sebastián Arévalo Ruiz'],
    ['Fernando Reyes Roca', 'Nicolás Villamar Paz'],
    ['Patricia Ortiz Navas', 'Claudia Trujillo Lara'],
    ['Eduardo Álvarez Luna', 'Emilia Romero Rojas'],
    ['Natalia Ochoa Vela', 'Samuel Bustamante Cruz'],
    ['Alejandro Palma Vargas', 'Mariana Suárez Peña'],
    ['Verónica Rivas Peña', 'Felipe Montero Roca'],
    ['Camilo Espinoza Celi', 'Ana Belén Pino Mora'],
    ['Gabriela Ledesma Arias', 'Martín Córdova Vega'],
    ['Hernán Delgado Gil', 'Rocío Tamayo Flores'],
    ['Elisa Torres Mora', 'Santiago Peralta Salas'],
    ['Manuel Pizarro Vélez', 'Victoria Arcos Rojas'],
    ['Rosa Elena Soto Paz', 'Luisana Muñoz Gil'],
    ['Cristóbal Ibarra Rojas', 'Óscar Cevallos Arias'],
    ['Julia Vera Sanches', 'Ximena Dueñas Solís'],
    ['Felipe Núñez Paredes', 'Esteban Sánchez Ruiz'],
    ['Teresa Rodríguez Vaca', 'Lina Bermúdez Cruz'],
    ['Iván Serrano Bravo', 'David Bonilla Vela'],
    ['Mónica Correa Ríos', 'Cecilia Maldonado Paz'],
];

// Convierte una secuencia única a dígitos 1–9 para crear RUC ficticios estables.
const demoRuc = (index) => (923_718_562_053 + index * 29_131_459_001)
    .toString(9)
    .replace(/[0-8]/g, (digit) => String(Number(digit) + 1));

export const pharmacyDemoTeams = specialties.map((specialty, index) => {
    const [doctor_name, assistant_name] = teamNames[index];
    return {
        doctor_name,
        doctor_ruc: demoRuc(index),
        assistant_name,
        specialty,
        zone: zones[Math.floor(index / 10)],
        insurance: insurers[index % insurers.length],
    };
});

const groups = [
    {
        size: 28,
        diagnosis: 'Enfermedades digestivas', ages: ['35–49 años', '18–34 años'],
        medications: [['Omeprazol', 28], ['Paracetamol', 14]],
        services: [
            ['Laboratorio · Hemograma', 28], ['Imágenes · Ecografía abdominal', 18],
            ['Procedimientos · Endoscopia digestiva alta', 10], ['Laboratorio · Perfil hepático', 8],
        ],
    },
    {
        size: 16,
        diagnosis: 'Infecciones intestinales', ages: ['18–34 años', '35–49 años'],
        medications: [['Omeprazol', 16], ['Sales de rehidratación oral', 16]],
        services: [
            ['Laboratorio · Coprológico', 16], ['Laboratorio · Hemograma', 6],
            ['Imágenes · Ecografía abdominal', 6], ['Imágenes · TAC de abdomen', 6],
        ],
    },
    {
        size: 14,
        diagnosis: 'Enfermedades respiratorias', ages: ['0–17 años', '18–34 años'],
        medications: [['Paracetamol', 14], ['Salbutamol', 8]],
        services: [
            ['Imágenes · Radiografía de tórax', 14], ['Laboratorio · Hemograma', 10],
            ['Procedimientos · Espirometría', 8],
        ],
    },
    {
        size: 12,
        diagnosis: 'Trastornos endocrinos y metabólicos', ages: ['50–64 años', '35–49 años'],
        medications: [['Metformina', 12], ['Atorvastatina', 7]],
        services: [
            ['Laboratorio · Glucosa en ayunas', 12], ['Laboratorio · Hemoglobina glicosilada', 12],
            ['Laboratorio · Perfil lipídico', 8], ['Procedimientos · Electrocardiograma', 6],
        ],
    },
    {
        size: 10,
        diagnosis: 'Anemias nutricionales', ages: ['18–34 años', '50–64 años'],
        medications: [['Hierro oral', 10]],
        services: [['Laboratorio · Hemograma', 10], ['Laboratorio · Ferritina', 10]],
    },
    {
        size: 8,
        diagnosis: 'Enfermedades circulatorias', ages: ['65 años o más', '50–64 años'],
        medications: [['Enalapril', 8], ['Atorvastatina', 5]],
        services: [
            ['Laboratorio · Perfil lipídico', 8], ['Procedimientos · Electrocardiograma', 8],
            ['Imágenes · Ecocardiograma', 6],
        ],
    },
    {
        size: 7,
        diagnosis: 'Enfermedades de vías biliares', ages: ['35–49 años', '50–64 años'],
        medications: [['Paracetamol', 7]],
        services: [
            ['Cirugía · Colecistectomía laparoscópica', 7], ['Imágenes · Ecografía abdominal', 7],
            ['Laboratorio · Hemograma', 7], ['Laboratorio · Perfil hepático', 7],
        ],
    },
    {
        size: 5,
        diagnosis: 'Hernias', ages: ['50–64 años', '35–49 años'],
        medications: [['Paracetamol', 5]],
        services: [
            ['Cirugía · Hernioplastia', 5], ['Laboratorio · Hemograma', 5],
            ['Procedimientos · Curación de heridas', 5],
        ],
    },
];

const applicableLabels = (pairs, index) => pairs
    .filter(([, count]) => index < count)
    .map(([label]) => label);

const demoMonthSlots = [0, 1, 2, 3, 4, 5, 4, 5, 4, 5, 3, 5];
const demoMedicationPrices = {
    Omeprazol: 5.56,
    Paracetamol: 3.18,
    'Sales de rehidratación oral': 6.47,
    Salbutamol: 8.94,
    Metformina: 4.76,
    Atorvastatina: 12.61,
    'Hierro oral': 7.16,
    Enalapril: 3.93,
};

// Cada atención simulada representa un paciente distinto con medicamentos entregados.
// No se crean cuentas, expedientes ni envíos en el servidor.
const encounters = groups.flatMap((group) => Array.from({ length: group.size }, (_, index) => ({
    diagnosis: group.diagnosis,
    age: group.ages[index % group.ages.length],
    medicines: applicableLabels(group.medications, index).map((name, position) => ({
        name,
        quantity: 1 + (index + position) % 3,
    })),
    services: applicableLabels(group.services, index),
    month: demoMonthSlots[index % demoMonthSlots.length],
})));
const partialEncounterIndex = encounters.findIndex(({ medicines }) => medicines.some(({ name }) => name === 'Omeprazol'));
encounters[partialEncounterIndex].medicines.find(({ name }) => name === 'Omeprazol').quantity = 8;

const getDemoTrend = (endMonth, medication, matchesGroup) => {
    const months = getPharmacyTrendMonths(endMonth);
    const values = months.map(() => ({ patients: 0, frequency: 0, value: 0 }));
    for (const [index, encounter] of encounters.entries()) {
        if (!matchesGroup(encounter, index)) continue;
        const medicines = encounter.medicines.filter(({ name }) => !medication || name === medication);
        if (medicines.length === 0) continue;
        values[encounter.month].patients++;
        for (const { name, quantity } of medicines) {
            values[encounter.month].frequency += quantity;
            values[encounter.month].value += quantity * demoMedicationPrices[name];
        }
    }
    return months.map(({ period }, index) => ({
        period,
        ...values[index],
        value: Number(values[index].value.toFixed(2)),
    }));
};

export const getDemoServiceTrend = (endMonth, service, medication) =>
    getDemoTrend(endMonth, medication, (encounter) => !service || encounter.services.includes(service));

export const getDemoSpecialtyTrend = (endMonth, specialty, medication) =>
    getDemoTrend(endMonth, medication, (_, index) =>
        !specialty || pharmacyDemoTeams[index % pharmacyDemoTeams.length].specialty === specialty);

export const getDemoSpecialtyProfit = (year, month, medication) => {
    const period = month ? `${year}-${String(month).padStart(2, '0')}` : year;
    const bySpecialty = new Map();
    for (const [index, encounter] of encounters.entries()) {
        if (!demoPeriods[encounter.month].period.startsWith(period)) continue;
        const { specialty } = pharmacyDemoTeams[index % pharmacyDemoTeams.length];
        const medicines = encounter.medicines.filter(({ name }) => !medication || name === medication);
        if (medicines.length === 0) continue;
        const totals = bySpecialty.get(specialty) || { frequency: 0, saleCents: 0, profitCents: 0 };
        for (const { name, quantity } of medicines) {
            const saleCents = Math.round(demoMedicationPrices[name] * 100);
            const costCents = Math.round(saleCents / 1.15);
            totals.frequency += quantity;
            totals.saleCents += saleCents * quantity;
            totals.profitCents += (saleCents - costCents) * quantity;
        }
        bySpecialty.set(specialty, totals);
    }

    return Array.from(bySpecialty, ([specialty, totals]) => ({
        specialty,
        frequency: totals.frequency,
        priced_frequency: totals.frequency,
        demo_cost_frequency: totals.frequency,
        value: totals.saleCents / 100,
        profit: totals.profitCents / 100,
    })).sort((left, right) => right.profit - left.profit || left.specialty.localeCompare(right.specialty, 'es'));
};

export const pharmacyDemoEncounterCount = encounters.length;

const counts = new Map();
const cohorts = new Map();
const doctorActivity = new Map();
const serviceCategories = [
    ['laboratory', 'Laboratorio'],
    ['imaging', 'Imágenes'],
    ['procedures', 'Procedimientos'],
    ['surgery', 'Cirugía'],
];
const addIndicator = (dimension, label, detail, quantity, itemValue) => {
    const key = JSON.stringify([dimension, label, detail]);
    const indicator = counts.get(key) || { dimension, label, detail, count: 0, frequency: 0, value: 0 };
    indicator.count++;
    indicator.frequency += quantity;
    indicator.value = Number((indicator.value + itemValue).toFixed(2));
    counts.set(key, indicator);
};

for (const [index, encounter] of encounters.entries()) {
    const team = pharmacyDemoTeams[index % pharmacyDemoTeams.length];
    const { doctor_name, zone, ...cohortFields } = team;
    const day = String(1 + (index * 17 + 7) % 28).padStart(2, '0');
    const sentDate = `${demoPeriods[encounter.month].period}-${day}`;
    const cohortKey = cohortFields.doctor_ruc;
    const cohort = cohorts.get(cohortKey) || {
        doctor_name,
        ...cohortFields,
        last_sent_date: sentDate,
        prescriptions: 0,
        laboratory: 0,
        imaging: 0,
        procedures: 0,
        surgery: 0,
    };
    if (sentDate > cohort.last_sent_date) cohort.last_sent_date = sentDate;
    cohort.prescriptions++;
    for (const [field, label] of serviceCategories) {
        if (encounter.services.some((service) => service.startsWith(`${label} ·`))) cohort[field]++;
    }
    cohorts.set(cohortKey, cohort);

    const activity = doctorActivity.get(doctor_name) || {
        dimension: 'doctor_activity',
        label: doctor_name,
        detail: '',
        count: 0,
        prescriptions: 0,
        frequency: 0,
        value: 0,
    };
    activity.count += encounter.medicines.length;
    activity.prescriptions++;
    doctorActivity.set(doctor_name, activity);

    for (const { name: medication, quantity } of encounter.medicines) {
        const itemValue = quantity * demoMedicationPrices[medication];
        activity.frequency += quantity;
        activity.value = Number((activity.value + itemValue).toFixed(2));
        addIndicator('demand', medication, '', quantity, itemValue);
        addIndicator('zone', zone, medication, quantity, itemValue);
        addIndicator('doctor', doctor_name, medication, quantity, itemValue);
        addIndicator('specialty', team.specialty, medication, quantity, itemValue);
        addIndicator('age', encounter.age, medication, quantity, itemValue);
        addIndicator('age_total', encounter.age, '', quantity, itemValue);
        addIndicator('diagnosis', encounter.diagnosis, medication, quantity, itemValue);
        for (const service of encounter.services) addIndicator('service', service, medication, quantity, itemValue);
    }
}

export const pharmacyDemoIndicators = [...counts.values(), ...doctorActivity.values()]
    .filter(({ count, dimension }) => count >= 5 || ['doctor', 'doctor_activity', 'age_total', 'specialty'].includes(dimension))
    .sort((first, second) => second.count - first.count || first.label.localeCompare(second.label, 'es-EC'));

export const pharmacyDemoCohorts = [...cohorts.values()]
    .sort((first, second) => second.prescriptions - first.prescriptions)
    .map((cohort) => ({
        ...cohort,
        ...Object.fromEntries(serviceCategories.map(([field]) => [field, cohort[field] || null])),
    }));


const demoProducts = Object.keys(demoMedicationPrices).map((name, index) => ({
    medicine_id: index + 1, name, code: `DEMO-${String(index + 1).padStart(3, '0')}`,
}));
const demoProductsByName = new Map(demoProducts.map((product) => [product.name, product]));
const demoDispatches = encounters.map((encounter, index) => {
    const team = pharmacyDemoTeams[index % pharmacyDemoTeams.length];
    const day = String(1 + (index * 17 + 7) % 28).padStart(2, '0');
    return {
        id: index + 1, version: 1,
        created_at: `${demoPeriods[encounter.month].period}-${day}T10:00:00-05:00`,
        patient: `Paciente de ejemplo ${index + 1}`, doctor: team.doctor_name,
        services: ['Receta', ...new Set(encounter.services.map((service) => service.split(' · ')[0]))],
        status: index === partialEncounterIndex ? 'incomplete' : 'complete',
        items: encounter.medicines.map(({ name, quantity }, position) => {
            const pending = index === partialEncounterIndex && name === 'Omeprazol' ? 2 : 0;
            return {
                item_id: position + 1, medicine_id: demoProductsByName.get(name).medicine_id,
                medication: name, dispensed: quantity, prescribed: quantity + pending, pending,
            };
        }),
    };
}).sort((first, second) => first.created_at.localeCompare(second.created_at) || first.id - second.id);

const demoInventory = demoProducts.map((product) => {
    const delivered = demoDispatches.flatMap((dispatch) => dispatch.items
        .filter(({ medicine_id }) => medicine_id === product.medicine_id)
        .map(({ dispensed }) => ({ quantity: -dispensed, prescription_id: dispatch.id, created_at: dispatch.created_at })));
    const openingBalance = 20 - delivered.reduce((total, item) => total + item.quantity, 0);
    let balance = 0;
    const movements = [
        { quantity: openingBalance, prescription_id: null, created_at: `${demoPeriods[0].period}-01T08:00:00-05:00` },
        ...delivered,
    ].map((item, index) => {
        balance += item.quantity;
        return { ...item, id: index + 1, balance };
    });
    return { ...product, quantity: balance, movements: movements.reverse() };
});

const pageOf = (items, offset) => ({
    items: items.slice(offset, offset + 30),
    has_more: offset + 30 < items.length,
});

export const getDemoDispatches = async ({ status, search, offset }) => {
    const query = search.toLowerCase();
    return pageOf(demoDispatches.filter((row) => (
        (status === 'all' || status === row.status || (status === 'differences' && row.status === 'incomplete'))
        && (!query || String(row.id) === query || row.patient.toLowerCase().includes(query))
    )).reverse(), offset);
};

export const getDemoStock = async ({ search, offset }) => {
    const query = search.toLowerCase();
    return pageOf(demoInventory.filter(({ code, name }) => code.toLowerCase().includes(query) || name.toLowerCase().includes(query))
        .map(({ medicine_id, name, code, quantity }) => ({ medicine_id, name, code, quantity })), offset);
};

export const getDemoStockMovements = async ({ medicineId, offset }) =>
    pageOf(demoInventory.find(({ medicine_id }) => medicine_id === medicineId)?.movements || [], offset);
