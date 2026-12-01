# AITROL Pharmacy

Servicio independiente de AITROL para operación e inteligencia farmacéutica. Contiene la experiencia presentada a Siegfried: indicadores de despacho, análisis por servicio, medicamento, zona, médico, especialidad, edad y diagnóstico, análisis de recetas, despacho, kardex y configuración comercial.

El acceso se habilita por usuario desde AITROL Panel. Cuando el servicio `aitrol-pharmacy` está activo, aparece “AITROL Pharmacy” en el selector de sistemas de AITROL Express y el ingreso utiliza un ticket SSO de un solo uso.

## Estructura

- `backend/`: API FastAPI y persistencia SQLite propia.
- `frontend/`: aplicación React + Vite.
- `docker/`: composición independiente y configuración Nginx.

## Desarrollo

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
DATABASE_PATH=./aitrol_pharmacy.db uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

La interfaz abre la demostración en `http://localhost:5173`. Para usar la API real, desactiva “Datos de demostración” en la propia pantalla.

## Docker

```bash
cp .env.example .env
docker compose -f docker/docker-compose.yml up -d --build
```

El servicio queda disponible únicamente en `127.0.0.1:8091`; el Nginx del host publica el dominio.

## Producción

Dominio: `https://farmacia.aitrol.app`

El registro DNS `A` debe apuntar a `165.22.157.139`. En el servidor, este repositorio se despliega como un stack de Docker separado de AITROL Express. Los archivos `docker/host-nginx-http.conf` y `docker/host-nginx-https.conf` contienen las fases previa y posterior a la emisión del certificado TLS.

Comprobaciones:

```bash
curl https://farmacia.aitrol.app/health
curl https://farmacia.aitrol.app/api/v1/pharmacy/profile
```
