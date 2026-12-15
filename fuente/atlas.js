// Líneas y servicios Atlas Copco SEGÚN EL ACUERDO DE DISTRIBUCIÓN (recibido el 14-12-2026).
// No sumar productos ni servicios que no estén en ese documento. Enlaces a atlascopco.com solo como texto (ENLACE); la información y la cotización quedan en el sitio de EGA.
// Fotos: galería oficial. REMOTA[slug] tiene prioridad; si no existe, se usa fuente/assets/atlas/<slug>.webp
const G = 'https://atlascopco.scene7.com/is/image/atlascopco/';
const q = '?wid=1400&fit=constrain&fmt=webp&qlt=82';

const REMOTA = {
 'compresores-de-piston': G+'ac-40e200hdol400-3-50-right'+q,
 'compresores-de-tornillo': G+'88_CT_Picture_001square'+q,
 'compresores-exentos-de-aceite': G+'ZT+22+VSD+Interior+04'+q,
 'sopladores-lobulares': G+'ZL+cam+001'+q,
 'secadores': G+'FX170+pack+R_3C'+q,
 'enfriadoras': G+'DetailImages-TCX'+q,
 'recuperacion-de-energia': G+'DetailImages-ER'+q,
 'repuestos-edmac-uni': G+'601696'+q,
};

const grupos = ['Compresores y sopladores', 'Tratamiento del aire y enfriamiento'];

const lineas = [
 { slug:'compresores-de-tornillo', g:0, n:'Compresores de tornillo lubricados',
   c:'Series G y GA, para producción continua de aire.',
   intro:'El compresor de tornillo está pensado para producir aire de forma continua. La elección depende del caudal y la presión que pide tu proceso.',
   tipos:['G 2-22','GA 5-30','GA 37-110','G / GA 110-160'] },
 { slug:'compresores-de-piston', g:0, n:'Compresores de pistón',
   c:'Series L y Automan, para demandas reducidas.',
   intro:'Los compresores de pistón cubren demandas reducidas de aire comprimido.',
   tipos:['Serie L','Serie Automan'] },
 { slug:'compresores-exentos-de-aceite', g:0, n:'Compresores exentos de aceite',
   c:'Tecnología de uña Z 15-50.',
   intro:'Cuando el aceite en el aire comprimido pone en riesgo el producto o el proceso, se usa compresión exenta de aceite.',
   tipos:['Compresor de uña Z 15-50'] },
 { slug:'sopladores-lobulares', g:0, n:'Sopladores lobulares',
   c:'Series ZL, aire a baja presión.',
   intro:'Los sopladores de lóbulos entregan aire exento de aceite a baja presión.',
   tipos:['ZL 1','ZL 2','ZL 3'] },
 { slug:'secadores', g:1, n:'Secadores de aire',
   c:'Refrigerativos F y FX, y de membrana SD.',
   intro:'La humedad del aire comprimido provoca condensación y corrosión. El secador se elige según el caudal y el punto de rocío que necesitas, entre otros datos.',
   tipos:['Refrigerativo F 5-130','Refrigerativo FX 5-300','Refrigerativo FX 400-500','Membrana SD 1-7'] },
 { slug:'filtros', g:1, n:'Filtros de aire',
   c:'UD, DD, PD, DDp, PDp, QD y QDT.',
   intro:'La filtración protege equipos neumáticos, secadores y procesos. Se define según el contaminante y la clase de pureza requerida.',
   tipos:['UD, DD, PD, DDp, PDp, QD y QDT (7-300)','UD, DD, PD, DDp, PDp, QD y QDT (360-500)'] },
 { slug:'tratamiento-de-condensados', g:1, n:'Drenajes y separadores de condensado',
   c:'Drenajes electrónicos IWD y separadores OSC.',
   intro:'El condensado de un sistema de aire comprimido puede contener aceite y debe drenarse y tratarse antes de desecharlo.',
   tipos:['Drenajes electrónicos IWD 50-500','Separadores de condensado OSC 12-2500'] },
 { slug:'estanques-de-aire', g:1, n:'Estanques de aire',
   c:'LV y LH, hasta 3 m³.',
   intro:'El estanque amortigua las variaciones de consumo y da reserva de aire a la red.',
   tipos:['Verticales LV','Horizontales LH','Capacidades hasta 3 m³'] },
 { slug:'enfriadoras', g:1, n:'Chillers industriales',
   c:'TCX 4-90A y TCA 55-215.',
   intro:'Los chillers mantienen la temperatura del agua que refrigera equipos y procesos.',
   tipos:['TCX 4-90A','TCA 55-215'] },
];

const serviciosAC = [
 { slug:'repuestos-y-lubricantes', n:'Consumibles, lubricantes y kits de servicio',
   c:'Lo que tu compresor necesita, hasta 90 kW.',
   intro:'Mantén tu compresor como debe estar, con los filtros, lubricantes y kits definidos por su fabricante.',
   items:[['Consumibles y filtros','Para compresores de hasta 90 kW.'],['Lubricantes','Según el equipo y su aplicación.'],['Kits de servicio','Las piezas de una intervención bajo un solo número de parte.'],['Equipos sobre 90 kW','Consumibles y repuestos evaluados caso a caso.']] },
 { slug:'reparacion-y-componentes', n:'Reparación y componentes mayores',
   c:'Para compresores de hasta 90 kW.',
   intro:'Reparación y reemplazo de componentes mayores en compresores de hasta 90 kW.',
   items:[['Reparación','Compresores de hasta 90 kW.'],['Componentes mayores','Reemplazo en compresores de hasta 90 kW.'],['Equipos sobre 90 kW','Reparación evaluada caso a caso.']] },
 { slug:'redes-de-aire-airnet', n:'Redes de aire AIRnet',
   c:'Cañerías de aluminio para distribuir aire comprimido.',
   intro:'Una red mal dimensionada o corroída pierde presión y energía. AIRnet es el sistema de cañerías de aluminio y accesorios de Atlas Copco.',
   items:[['Cañerías y accesorios','Sistema AIRnet.'],['Alcance','Para todo el rango de equipos.']] },
 { slug:'optimizacion-y-sensores', n:'Optimización y sensores',
   c:'Control central y sensores.',
   intro:'Un control central coordina los compresores de la sala.',
   items:[['Sensores','Para todo el rango de equipos.'],['Optimización','Control central de compresores.'],['Alcance','Para todo el rango de equipos.']] },
 { slug:'recuperacion-de-energia', n:'Recuperación de energía y bomba de calor',
   c:'Aprovechar el calor de la compresión.',
   intro:'Parte importante de la energía que consume un compresor se transforma en calor. Recuperarlo permite usarlo en otros procesos.',
   items:[['Recuperación de energía','Sistemas ER.'],['Bomba de calor','Consultar según equipo.'],['Alcance','Para todo el rango de equipos.']] },
 { slug:'repuestos-edmac-uni', n:'Repuestos EDMAC y UNI',
   c:'Para todo el rango de equipos.',
   intro:'UNI es la gama de repuestos de Atlas Copco para compresores de otras marcas. Envíanos marca, modelo y número de serie.',
   items:[['Repuestos EDMAC','Consultar disponibilidad.'],['Repuestos UNI','Para equipos de otras marcas.'],['Alcance','Para todo el rango de equipos.']] },
];


// Ficha y "Qué resuelve": SOLO datos con fuente (ver FUENTES.md). Sin fuente, no se publica.
const FICHA = {
 'compresores-de-tornillo': [['Tecnología','Tornillo rotativo con inyección de aceite'],['Potencia','De 2,2 a 160 kW, según modelo'],['Presión serie G','7,5 a 13 bar(g)'],['Presión GA 37-90','7,5 a 13 bar(g)'],['Caudal GA 37-90','318 a 1.052 m³/h'],['Intervalo de servicio GA 37-90','4.000 horas']],
 'compresores-de-piston': [['Tecnología','Pistón'],['Potencia serie L (LE)','1,5 a 15 kW'],['Caudal serie L (LE)','12 a 114 m³/h']],
 'compresores-exentos-de-aceite': [['Tecnología','Compresor de uña exento de aceite'],['Calidad de aire serie Z','Clase 0, ISO 8573-1'],['Opción ZT 15-22','Secador integrado']],
 'sopladores-lobulares': [['Tecnología','Tres lóbulos, desplazamiento positivo'],['Presión de trabajo','0,3 a 1 bar(g)'],['Temperatura ambiente','Hasta +50 °C'],['Aplicaciones','Aguas residuales y transporte neumático']],
 'secadores': [['Punto de rocío FX','Hasta +3 °C'],['Caudal FX 5-300','6 a 300 l/s'],['Drenaje FX 5-300','Electrónico, sin pérdida de aire'],['Para elegir','Caudal, punto de rocío, presión, temperatura de entrada y ambiente, lugar de instalación']],
 'filtros': [['Polvo seco','DDp+ y PDp+'],['Aceite en aerosol','DD+ (0,08 mg/m³), PD+ (0,008 mg/m³), UD+ (0,001 mg/m³)'],['Vapor de aceite','QD+ y QDT+'],['Norma de pureza','ISO 8573-1:2010']],
 'tratamiento-de-condensados': [['Drenaje IWD','Electrónico, sin pérdida de aire'],['Separador OSC','Para condensado con aceite'],['Aceite a la salida (OSC)','Máximo 10 ppm']],
 'estanques-de-aire': [['Formato','Vertical (LV) u horizontal (LH)'],['Capacidad','Hasta 3 m³'],['Construcción','Recipiente galvanizado'],['Incluye','Válvula de seguridad y manómetro']],
 'enfriadoras': [['TCX 4-90A','Aprox. 4 a 90 kW de refrigeración'],['TCX','Condensador por aire y módulo hidráulico integrado'],['TCA 55-215','55 a 228 kW de refrigeración'],['TCA','Free-cooling y preenfriamiento adiabático, según versión']],
};

// [situación del cliente, qué ofrece el equipo según el fabricante]
const DOLORES = {
 'compresores-de-tornillo': [['La producción necesita aire de forma continua.','La serie G está diseñada para funcionar de forma continua en entornos exigentes.'],['La sala de compresores alcanza altas temperaturas.','La serie G trabaja con temperaturas de hasta 46 °C.'],['Las mantenciones frecuentes interrumpen la operación.','El GA 37-90 tiene intervalos de servicio de 4.000 horas.']],
 'compresores-de-piston': [['Tu demanda de aire es reducida.','La gama de pistón Automan está pensada para demandas reducidas.'],['Necesitas un equipo de larga vida útil.','El bloque compresor de la serie AC trabaja a bajas revoluciones.'],['La condensación afecta al compresor.','El bloque de aluminio evita ese riesgo.']],
 'compresores-exentos-de-aceite': [['El aceite puede contaminar el producto.','El aire Clase 0 elimina el riesgo de contaminación por aceite del compresor.'],['Tu industria exige aire puro: alimentos, farmacéutica o electrónica.','Los compresores Z cuentan con certificación ISO 8573-1 Clase 0.'],['Falta espacio para compresor y secador.','El ZT 15-22 ofrece secador integrado opcional.']],
 'sopladores-lobulares': [['Tu proceso usa aire a baja presión.','Los sopladores ZL trabajan entre 0,3 y 1 bar(g).'],['El equipo opera con calor o en altura.','Funcionan en alta temperatura o gran altitud.'],['Quieres una mantención simple.','La tecnología de tres lóbulos tiene un diseño sencillo de mantener.']],
 'secadores': [['Se forma condensación en la red de aire.','El secador FX retira la humedad del aire comprimido.'],['La humedad y la corrosión provocan detenciones.','Secar el aire reduce las detenciones asociadas a condensación y corrosión.'],['Se pierde aire al purgar condensado.','El FX 5-300 incluye drenaje electrónico sin pérdida de aire.']],
 'filtros': [['Los contaminantes desgastan los equipos.','Los filtros retienen polvo, aerosol y vapor de aceite, y gotas de agua, según su grado.'],['Los filtros suman caída de presión.','Las series DDp+ y PDp+ usan medio plegado, con menor caída de presión y mayor vida útil.'],['No sabes qué filtro necesitas.','Cada clase de pureza ISO 8573-1:2010 tiene su combinación de filtros y secador.']],
 'tratamiento-de-condensados': [['El condensado con aceite puede llegar al desagüe.','El separador OSC retira el aceite antes del vertido.'],['Debes cumplir la normativa ambiental local.','La separación de aceite y agua ayuda a cumplirla.'],['Se pierde aire comprimido al drenar.','El IWD descarga solo al llegar a un nivel definido, sin pérdida de aire.']],
 'estanques-de-aire': [['La presión varía con los cambios de demanda.','El depósito compensa esas fluctuaciones.'],['El compresor arranca y cicla en exceso.','El depósito reduce los ciclos y los arranques frecuentes.'],['Hay peaks de consumo de corta duración.','El aire almacenado ayuda a cubrirlos.']],
 'enfriadoras': [['Tu proceso necesita agua refrigerada.','La gama TCX cubre de aprox. 4 a 90 kW y la TCA de 55 a 228 kW.'],['Falta espacio dentro de la planta.','La serie TCX admite instalación interior o exterior.'],['Quieres aprovechar el frío exterior.','La serie TCA ofrece versiones con free-cooling.']],
 'repuestos-y-lubricantes': [['Una pieza que falta deja la mantención incompleta.','El kit de servicio reúne las piezas bajo un solo número de parte.'],['Quieres conservar el rendimiento del equipo.','Los repuestos originales mantienen la integridad y el rendimiento del compresor.'],['Las detenciones no planificadas frenan la producción.','Según Atlas Copco, el kit de servicio ayuda a evitarlas.']],
 'redes-de-aire-airnet': [['La corrosión y las pérdidas de presión afectan la red.','El aluminio resiste la corrosión y su interior liso reduce las pérdidas.'],['Necesitas ampliar la red sin frenar la operación.','El sistema modular permite modificar o ampliar la red sin afectar la operación.'],['La caída de presión encarece el consumo.','Según Atlas Copco, 1 bar de caída aumenta 7 % el consumo de energía.']],
 'optimizacion-y-sensores': [['Cada compresor regula su presión por separado.','Un controlador central los coordina y estabiliza el sistema.'],['La energía del aire comprimido pesa en tus costos.','El controlador Optimizer 4.0 está pensado para reducirlos.']],
 'recuperacion-de-energia': [['El calor del compresor se pierde.','Se puede recuperar hasta el 94 % como agua o aire caliente.'],['Necesitas agua caliente en tus procesos.','El agua recuperada puede llegar a 90 °C, según la instalación.'],['Calefaccionas espacios o procesos.','La energía recuperada puede destinarse a calefacción, agua caliente o procesos.']],
 'repuestos-edmac-uni': [['Tienes compresores de otras marcas.','UNI ofrece repuestos, kits y lubricantes para equipos de terceros.'],['Te preocupa la calidad del repuesto alternativo.','La gama UNI está diseñada para cumplir o superar las especificaciones originales.']],
};

// Enlace directo a la sección de Atlas Copco (manual de distribuidores, págs. 4 y 15). Enlace de texto, no botón.
const CL = 'https://www.atlascopco.com/es-cl/compressors/';
const ENLACE = {
 'compresores': CL+'products',
 'compresores-de-tornillo': CL+'products/air-compressor/rotary-screw-compressor',
 'compresores-de-piston': CL+'products/air-compressor/piston-compressor',
 'compresores-exentos-de-aceite': CL+'products/air-compressor/oil-free-air-compressors',
 'sopladores-lobulares': CL+'products/air-blowers/lobe-blowers-zl',
 'secadores': CL+'products/air-dryers',
 'filtros': CL+'products/air-filters',
 'tratamiento-de-condensados': CL+'products/condensate-treatment',
 'estanques-de-aire': CL+'products',
 'enfriadoras': CL+'products/industrial-water-cooling-systems',
 'repuestos-y-lubricantes': CL+'service/parts',
 'reparacion-y-componentes': CL+'service',
 'redes-de-aire-airnet': CL+'service/parts/airnet-piping',
 'optimizacion-y-sensores': CL+'service/efficiency/compressor-control-system',
 'recuperacion-de-energia': CL+'products/energy-conversion/energy-recovery-systems',
 'repuestos-edmac-uni': CL+'service/parts',
};

module.exports = { ENLACE, grupos, lineas, serviciosAC, REMOTA, FICHA, DOLORES };
