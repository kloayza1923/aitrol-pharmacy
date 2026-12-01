import assert from 'node:assert/strict';
import test from 'node:test';
import {
    getDemoDispatches,
    getDemoSpecialtyProfit,
    getDemoStock,
    getDemoStockMovements,
    getDemoSpecialtyTrend,
    pharmacyDemoEndMonth,
    pharmacyDemoIndicators,
    pharmacyDemoTeams,
} from '../src/pages/pharmacy/pharmacyDemo.js';
import { calculateLinearRegression } from '../src/utils/linearRegression.js';

test('la demostración cruza cada medicamento con su especialidad y conserva sus totales', () => {
    const bySpecialty = pharmacyDemoIndicators.filter(({ dimension }) => dimension === 'specialty');
    const specialtyNames = new Set(pharmacyDemoTeams.map(({ specialty }) => specialty));
    assert.ok(bySpecialty.length);
    assert.ok(bySpecialty.every(({ label, detail, frequency }) =>
        specialtyNames.has(label) && detail && frequency > 0));

    for (const demand of pharmacyDemoIndicators.filter(({ dimension }) => dimension === 'demand')) {
        const matching = bySpecialty.filter(({ detail }) => detail === demand.label);
        const frequency = matching.reduce((sum, item) => sum + item.frequency, 0);
        const totalCents = matching.reduce((sum, item) => sum + Math.round(item.value * 100), 0);
        assert.equal(frequency, demand.frequency);
        assert.equal(totalCents, Math.round(demand.value * 100));
    }
});

test('la tendencia por especialidad aplica ambos filtros y conserva la frecuencia y el valor', () => {
    const matching = pharmacyDemoIndicators.find(({ dimension }) => dimension === 'specialty');
    const trend = getDemoSpecialtyTrend(pharmacyDemoEndMonth, matching.label, matching.detail);
    assert.equal(trend.length, 6);
    assert.equal(trend.at(-1).period, pharmacyDemoEndMonth);
    assert.equal(trend.reduce((sum, point) => sum + point.frequency, 0), matching.frequency);
    assert.equal(trend.reduce((sum, point) => sum + Math.round(point.value * 100), 0), Math.round(matching.value * 100));

    const all = getDemoSpecialtyTrend(pharmacyDemoEndMonth);
    assert.equal(calculateLinearRegression(all, { minObservations: 3 }).hasTrend, true);
});


test('clasifica por ganancia y aplica los filtros de mes, año y medicamento', () => {
    const [year, month] = pharmacyDemoEndMonth.split('-').map(Number);
    const ranking = getDemoSpecialtyProfit(year);
    assert.ok(ranking.length > 5);
    assert.ok(ranking.every((item, index) => index === 0 || ranking[index - 1].profit >= item.profit));
    assert.ok(ranking.every(({ profit, value }) => profit > 0 && profit < value));

    const medicine = 'Paracetamol';
    const monthlyRanking = getDemoSpecialtyProfit(year, month, medicine);
    const trendPoint = getDemoSpecialtyTrend(pharmacyDemoEndMonth, '', medicine).at(-1);
    assert.ok(monthlyRanking.length);
    assert.equal(monthlyRanking.reduce((sum, item) => sum + item.frequency, 0), trendPoint.frequency);
    assert.equal(
        monthlyRanking.reduce((sum, item) => sum + Math.round(item.value * 100), 0),
        Math.round(trendPoint.value * 100),
    );
    assert.ok(monthlyRanking.reduce((sum, item) => sum + item.profit, 0) < ranking.reduce((sum, item) => sum + item.profit, 0));
    assert.deepEqual(getDemoSpecialtyProfit(year - 1, month, medicine), []);
});


test('la demostración refleja las mismas unidades en la receta, el dashboard y el kardex', async () => {
    const { items: [difference] } = await getDemoDispatches({ status: 'differences', search: '', offset: 0 });
    const medicine = difference.items.find(({ medication }) => medication === 'Omeprazol');
    assert.deepEqual([medicine.prescribed, medicine.dispensed, medicine.pending], [10, 8, 2]);

    const { items: [stock] } = await getDemoStock({ search: 'Omeprazol', offset: 0 });
    let offset = 0;
    let received = 0;
    let delivered = 0;
    do {
        const { items, has_more } = await getDemoStockMovements({ medicineId: stock.medicine_id, offset });
        delivered -= items.filter(({ prescription_id }) => prescription_id).reduce((sum, item) => sum + item.quantity, 0);
        received += items.filter(({ prescription_id }) => !prescription_id).reduce((sum, item) => sum + item.quantity, 0);
        offset = has_more ? offset + 30 : 0;
    } while (offset);
    assert.equal(received - delivered, stock.quantity);
    assert.equal(delivered, pharmacyDemoIndicators.find(({ dimension, label }) => dimension === 'demand' && label === 'Omeprazol').frequency);
});
