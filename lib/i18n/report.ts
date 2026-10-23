import type { Report } from '../matrix';
import { themes,topics } from './es';
export function spanishReport(report:Report):Report {
 const child=report.input.mode==='child',pair=report.input.mode==='compatibility';
 const intro=child?'Para acompañar a un niño o una niña':pair?'Para conversar juntos':'Para tu reflexión personal';
 const caution=child?'Observa sus necesidades e intereses reales; esto no es una evaluación del desarrollo.':pair?'Cada persona puede vivirlo de manera diferente. Pregunta y escucha en lugar de tratar un número como un veredicto.':'Busca un ejemplo real que encaje con el tema y otro que lo cuestione.';
 const basic:Record<string,string>={overview:pair?'Dinámica compartida':child?'Una mirada para comprender':'Cualidades personales',talents:pair?'Fortalezas compartidas':child?'Intereses y exploración':'Talentos y expresión',relationships:pair?'Comunicación':child?'Conexión con la familia':'Relaciones',direction:child?'Próximos pasos de apoyo':'Dirección y práctica'};
 return {...report,sections:report.sections.map(section=>{
  const theme=themes[section.number];let topic=topics[section.id];
  if(pair&&section.id==='resources')topic=['Recursos compartidos','las distintas actitudes ante los recursos','¿Qué significa suficiente para cada uno?','Comparad prioridades sin usar el gráfico para decidir cuestiones financieras.'];
  if(child&&section.id==='learning')topic=['Aprender con curiosidad','ofrecer diferentes formas de descubrir','¿Qué eligió investigar por iniciativa propia?','Ofrece un cuento, una actividad práctica y una conversación; sigue su interés.'];
  if(child&&section.id==='voice')topic=['Su voz y sus decisiones','dejar espacio a sus preferencias','¿Cuándo cambiaste de opinión después de escucharle?','Ofrece dos opciones adecuadas y respeta su elección.'];
  if(child&&section.id==='repair')topic=['Reparación y tranquilidad','mostrar que los errores se pueden reparar','¿Cómo puedes dar ejemplo de responsabilidad?','Reconoce un pequeño error y muestra cómo repararlo con amabilidad.'];
  return {...section,label:basic[section.id]||topic?.[0]||'Tema de una lectura anterior',title:theme[0],text:`${intro}, este tema explora ${topic?.[1]||'las cualidades simbólicas de esta posición'}. ${theme[1]} ${caution}`,question:topic?.[2]||theme[3],practice:topic?.[3]||theme[2]};
 }),rows:report.rows.map((row,i)=>({...row,label:['Corona','Tercer ojo','Garganta','Corazón','Plexo solar','Sacro','Raíz'][i]}))};
}
export function spanishError(message:string,status?:number){
 const messages:Record<string,string>={
  'Enter your details to begin.':'Introduce tus datos para comenzar.',
  'Choose a calculation type.':'Elige un tipo de lectura.',
  'Enter a name of up to 60 characters.':'Introduce un nombre de hasta 60 caracteres.',
  'Enter a valid date of birth.':'Introduce una fecha de nacimiento válida.',
  'Use a real date from 1900 onwards.':'Utiliza una fecha real a partir de 1900.',
  'Date of birth cannot be in the future.':'La fecha de nacimiento no puede estar en el futuro.',
  'Use Personal for someone aged 18 or older.':'Utiliza el modo Personal para mayores de 18 años.',
  'Enter your partner’s name (up to 60 characters).':'Introduce el nombre de la otra persona (hasta 60 caracteres).',
  'Too many requests. Please try again in a minute.':'Demasiadas solicitudes. Vuelve a intentarlo en un minuto.',
  'Request too large.':'La solicitud es demasiado grande.',
 };
 return messages[message]||(status===401||status===403?'Inicia sesión para acceder a esta función.':status===429?'Demasiadas solicitudes. Espera un minuto.':'No se pudo completar la solicitud. Revisa los datos o vuelve a intentarlo.');
}
