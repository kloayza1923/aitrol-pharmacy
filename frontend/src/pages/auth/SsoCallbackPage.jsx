import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const middlewareUrl = import.meta.env.VITE_MIDDLEWARE_URL || 'http://localhost:8010';

const SsoCallbackPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const ticket = params.get('ticket');
    if (!ticket) {
      setError('No se recibió un ticket de acceso.');
      return;
    }
    const exchange = async () => {
      try {
        const middleware = await axios.post(`${middlewareUrl}/api/v1/sso/exchange`, {
          ticket,
          target: 'aitrol-pharmacy',
        });
        const session = await axios.post('/api/v1/auth/sso/exchange', {
          assertion: middleware.data.assertion,
        });
        localStorage.setItem('aitrol-pharmacy-token', session.data.access_token);
        localStorage.setItem('aitrol-pharmacy-user', JSON.stringify(session.data.user));
        navigate('/pharmacy?modo=demo', { replace: true });
      } catch (requestError) {
        setError(requestError.response?.data?.detail || 'No se pudo iniciar la sesión de Farmacia.');
      }
    };
    exchange();
  }, [navigate, params]);

  return <main className="sso-status"><h1>AITROL Pharmacy</h1><p>{error || 'Validando acceso seguro…'}</p></main>;
};

export default SsoCallbackPage;
