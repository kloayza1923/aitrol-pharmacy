import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { pharmacyApi } from '../../api/pharmacy.api';

export const usePharmacyMode = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const demo = searchParams.get('modo') === 'demo';
    const setDemo = (enabled) => {
        const next = new URLSearchParams(searchParams);
        if (enabled) next.set('modo', 'demo');
        else next.delete('modo');
        setSearchParams(next, { replace: true });
    };
    return { demo, setDemo };
};

export const currentPharmacyMonth = () => new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Guayaquil',
    year: 'numeric',
    month: '2-digit',
}).format(new Date());

export const formatPharmacyMonth = (month) =>
    new Intl.DateTimeFormat('es-EC', {
        timeZone: 'UTC',
        year: 'numeric',
        month: 'long',
    }).format(new Date(`${month}-01T00:00:00Z`));

export const usePharmacyReport = (report, enabled = true) => {
    const [month, setMonth] = useState(currentPharmacyMonth);
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();
        pharmacyApi.getReport(report, month, controller.signal)
            .then((items) => setResult({ month, attempt, items }))
            .catch(() => {
                if (!controller.signal.aborted) setResult({ month, attempt, error: true });
            });
        return () => controller.abort();
    }, [enabled, report, month, attempt]);

    const current = result?.month === month && result.attempt === attempt ? result : null;
    return {
        month,
        setMonth,
        items: current?.items || [],
        loading: enabled && !current,
        error: Boolean(current?.error),
        retry: () => setAttempt((value) => value + 1),
    };
};
