import { useEffect, useState } from 'react';
import axios from 'axios';

export default function App() {
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:4000/api/saludo')
      .then((res) => {
        setMensaje(res.data.mensaje);
        setCargando(false);
      })
      .catch((err) => {
        console.error('Error al conectar con la API:', err);
        setCargando(false);
      });
  }, []);

  return (
    <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>
      <h1>Frontend React</h1>
      {cargando ? <p>Cargando datos del servidor...</p> : <h3>Respuesta del Backend: {mensaje}</h3>}
    </div>
  );
}