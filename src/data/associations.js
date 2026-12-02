// src/data/associations.js
import michiclanlogo from '../../assets/asociacioneslogo/Michiclan.png';
import caninos911 from '../../assets/asociacioneslogo/Caninos911.png'

export const associations = [
  {
    id: '1',
    name: 'Michiclan Villahermosa',
    logo: michiclanlogo,
    description: 'Colectivo voluntario que alimenta, esteriliza y cuida a los gatos del Parque Tomás Garrido.',
    contactPhone: '',
    contactEmail: '',
    contactPage: 'https://www.facebook.com/share/1HVZerMhrF/',
    location: 'Parque Tomás Garrido Canabal, Villahermosa, Tabasco',
    donationUrl: 'https://michiclanvhsa.softr.app/donar',
    tableData: [
      { key: 'Alimento', value: 'Croquetas y alimento húmedo para los gatos del parque.' },
      { key: 'Insumos', value: 'Arena, medicamentos, cobijas.' },
      { key: 'Esterilizaciones', value: 'Apoyo económico para jornadas de esterilización.' },
      { key: 'Hogar temporal', value: 'Espacio para gatitos rescatados.' },
    ],
  },

  {
    id: '2',
    name: 'Caninos 911',
    logo: caninos911,
    description: 'Caninos 911 A.C. es una asociación sin fines de lucro, fundada en 21 de mayo de 2015 cuyo objetivo y finalidad es albergar a perritos rescatados de las calles en situación extrema de abandono y maltrato. Conformado por un grupo de personas que de manera voluntaria trabajan con compromiso, responsabilidad y entrega para el cumplimiento de un objetivo en común: el amor y respeto por los animales de compañía.',
    contactPhone: '993 207 2120',
    contactEmail: 'info@caninos911.gob.mx',
    contactPage: 'https://www.caninos911.org.mx/',
    location: '17.978733095556, -90',
    donationUrl: 'https://www.caninos911.org.mx/donacion.html',
    tableData: [
      { key: 'Alimento', value: 'Croquetas y alimento húmedo para los perros.' },
      { key: 'Insumos', value: 'Detergentes, Herramientas de limpieza, .' },
      { key: 'Comodidad', value: 'Casitas para perros de distintos tamaños, toallas de secado, camas para mascotas, etc.' },
    ],
  },
  // 🔜 Aquí agregarás más asociaciones en el futuro
];