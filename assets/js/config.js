/* Configuración de Nuvika University.
 * API_URL: pega aquí la URL /exec de la implementación de Apps Script.
 * Vacío = modo demostración (todo corre en este navegador, sin guardar en el servidor). */
window.NU_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbzVZN-jweTLlxe883jT6Pt5JzbHRCxo4NYVe-ijBDtaJOueugV-y-P2-L7i7rMKJyQHJA/exec',
  SOPORTE: 'https://t.me/nuvika_support',
  // Aviso de pausa: se muestra arriba en todas las pantallas hasta la fecha «hasta».
  // Para quitarlo antes, borra este bloque o pon PAUSA: null.
  PAUSA: {
    hasta: '2027-01-02T00:00:00-05:00',
    titulo: 'Pausa de fin de año',
    mensaje: 'El proceso de formación y certificación está en pausa por las fiestas y se retoma el viernes 2 de enero. Tus avances están guardados: no pierdes nada. ¡Felices fiestas!'
  },
  // Redes oficiales que se invita a seguir (tipo: instagram | tiktok | facebook | linkedin | youtube | web)
  REDES: [
    { tipo: 'instagram', nombre: 'Instagram', usuario: '@nuvikaedutech', url: 'https://www.instagram.com/nuvikaedutech/' },
    { tipo: 'tiktok', nombre: 'TikTok', usuario: '@nuvikaedutech', url: 'https://www.tiktok.com/@nuvikaedutech' },
    { tipo: 'facebook', nombre: 'Facebook', usuario: 'Nuvika EduTech', url: 'https://www.facebook.com/profile.php?id=61595725297970' },
    { tipo: 'linkedin', nombre: 'LinkedIn', usuario: 'Nuvika EduTech', url: 'https://www.linkedin.com/company/nuvika-edutech/' },
    { tipo: 'web', nombre: 'Sitio web', usuario: 'nuvika-edu.com', url: 'https://nuvika-edu.com/' }
  ]
};
