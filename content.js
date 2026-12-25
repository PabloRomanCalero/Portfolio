const GITHUB = "https://github.com/PabloRomanCalero";
export const EMAIL = "pabloromancalero@gmail.com";

const contact = {
  ask: "¿Cómo te contacto?",
  words: ["contact", "correo", "email", "escrib", "hablar", "contrat"],
  answer: `<p>Lo mejor es el correo: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`,
};

// Cada espacio tiene una conversación y un archivo.
// "words" son las raíces que se buscan en lo que escribe el visitante.
export const SPACES = [
  {
    id: "sobre-mi",
    group: "Yo",
    title: "Sobre mí",
    detail: "Odoo, móvil y web",
    badge: "PR",
    intro: `
      <h1>Hola, soy Pablo</h1>
      <p>Desarrollo módulos a medida para <a href="#odoo">Odoo</a> con Python, en Valencia. También hago aplicaciones móviles y web, de la interfaz a la base de datos.</p>
      <p>Esto se recorre como un IDE. Cada espacio tiene una conversación y un archivo:</p>
      <ul>
        <li><a href="#odoo">Odoo</a>: experiencia modificando flujos de módulos como CRM, ventas, compras, inventario y sitio web</li>
        <li><a href="#trueq">trueq</a>: app para intercambiar productos</li>
        <li><a href="#chicverse">Chicverse</a>: tienda de moda y red social</li>
        <li><a href="#beaver-siege">Beaver Siege</a>: juego 2D</li>
      </ul>`,
    questions: [
      {
        ask: "¿Con qué tecnologías trabajas?",
        words: ["tecnolog", "lenguaj", "stack", "herramient", "python", "supabase", "framework", "linux", "git"],
        answer: `
          <ul>
            <li><strong>Lenguajes:</strong> Python, Dart, PHP, JavaScript y C#</li>
            <li><strong>Frameworks y plataformas:</strong> Odoo, Flutter, Laravel, Astro y Unity</li>
            <li><strong>Datos y backend:</strong> Supabase, PostgreSQL y MySQL</li>
            <li><strong>Herramientas:</strong> Git y Linux</li>
          </ul>`,
      },
      {
        ask: "¿Cuánto programas?",
        words: ["cuant", "horas", "wakatime", "tiempo"],
        answer: `<p>WakaTime lleva registradas más de 1.300 horas mías delante del editor.</p>`,
      },
      contact,
    ],
    file: {
      name: "pablo/__manifest__.py",
      lang: "python",
      source: `{
    "name": "Pablo Román",
    "summary": "Desarrollo en Odoo, móvil y web",
    "category": "Desarrollo",
    "website": "https://github.com/PabloRomanCalero",
    "depends": [
        # Lenguajes
        "python", "dart", "php", "javascript", "csharp",
        # Frameworks y plataformas
        "odoo", "flutter", "laravel", "astro", "unity",
        # Datos y backend
        "supabase", "postgresql", "mysql",
        # Herramientas
        "git", "linux",
    ],
    "data": [
        "experiencia/odoo.xml",
        "proyectos/trueq.dart",
        "proyectos/chicverse.php",
        "proyectos/beaver_siege.cs",
    ],
    "installable": True,
    "application": True,
}`,
    },
  },
  {
    id: "odoo",
    group: "Yo",
    title: "Odoo",
    detail: "Mi experiencia",
    image: "img/odoo.svg",
    intro: `
      <h1>Odoo</h1>
      <p>Es mi trabajo en <strong>AC Fluid Automatización S.L.</strong> desde el 14 de julio de 2025. Con Odoo 17 Enterprise, programo módulos propios en Python y modifico los flujos de los que ya existen:</p>
      <ul>
        <li><strong>CRM:</strong> visitas comerciales, oportunidades enlazadas con sus presupuestos y segmentación de clientes</li>
        <li><strong>Ventas:</strong> márgenes, avisos de precios y fechas pendientes, y diseño de los presupuestos en PDF</li>
        <li><strong>Compras:</strong> solicitudes creadas desde la venta y costes de proveedor</li>
        <li><strong>Inventario:</strong> preparación de pedidos, albaranes y etiquetas de envío</li>
        <li><strong>Sitio web:</strong> portal donde el cliente consulta y confirma sus presupuestos</li>
        <li><strong>Integraciones:</strong> Brevo, transportista e impresoras</li>
      </ul>`,
    questions: [
      {
        ask: "¿Qué problemas resuelves?",
        words: ["problem", "resuelv", "ejemplo", "margen", "hac"],
        answer: `<p>Sobre todo, que los datos no se contradigan entre departamentos. Por ejemplo, que el margen de una venta tenga en cuenta lo que ha costado de verdad la compra, o que al perder una oportunidad no queden presupuestos abiertos.</p>`,
      },
      {
        ask: "¿Qué has automatizado?",
        words: ["automat", "aviso", "tarea", "imprim", "etiquet"],
        answer: `
          <ul>
            <li>Recordatorios de presupuestos que el cliente aún no ha visto</li>
            <li>Impresión de albaranes y etiquetas de envío</li>
            <li>Comprobación diaria de las fechas de entrega</li>
            <li>Actividades de seguimiento al crear una oportunidad</li>
          </ul>`,
      },
      {
        ask: "¿Qué has integrado?",
        words: ["integr", "brevo", "implement", "herramient", "salient", "conect", "transport"],
        answer: `
          <ul>
            <li><strong>Brevo</strong> como servidor de correo saliente</li>
            <li>El <strong>transportista</strong>, para generar las etiquetas de envío</li>
            <li>Las <strong>impresoras</strong>, para imprimir desde Odoo sin descargar archivos</li>
          </ul>`,
      },
      {
        ask: "¿Se puede ver el código?",
        words: ["codigo", "ver", "repositori", "privad"],
        answer: `<p>No, es privado. El código que sí puedes ver está en <a href="#trueq">trueq</a>, <a href="#chicverse">Chicverse</a> y <a href="#beaver-siege">Beaver Siege</a>.</p>`,
      },
    ],
    file: {
      name: "experiencia/odoo.xml",
      lang: "xml",
      source: `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <!-- Mi trabajo, contado como un registro de Odoo -->
    <record id="contrato_ac_fluid" model="hr.contract">
        <field name="name">Desarrollo en Odoo</field>
        <field name="employee_id" ref="pablo_roman"/>
        <field name="company_id" ref="ac_fluid"/>
        <field name="date_start">2025-07-14</field>
        <field name="state">open</field>
        <field name="notes">Odoo 17 Enterprise: CRM, ventas, compras,
            inventario, sitio web e integraciones</field>
    </record>
</odoo>`,
    },
  },
  {
    id: "trueq",
    group: "Proyectos",
    title: "trueq",
    detail: "App móvil",
    image: "img/trueq.png",
    intro: `
      <h1>trueq</h1>
      <p>App móvil para intercambiar productos entre particulares, hecha con Flutter y Supabase.</p>
      <ul>
        <li>Los productos se descubren deslizando tarjetas</li>
        <li>Chat en tiempo real con notificaciones push</li>
        <li>Inicio de sesión con correo, Google y Facebook</li>
      </ul>
      <p><a href="${GITHUB}/trueq">Ver trueq en GitHub</a></p>`,
    questions: [
      {
        ask: "¿Cómo elige qué productos enseñar?",
        words: ["elig", "producto", "recom", "tarjeta", "algoritm", "codigo"],
        answer: `<p>Ordena las categorías que más te gustan y reparte las tarjetas según ese orden: la primera recibe más productos y la última, al menos uno. El código está en el archivo de <a href="#trueq">trueq</a>.</p>`,
      },
      {
        ask: "¿Qué hace Supabase aquí?",
        words: ["supabase", "backend", "base", "datos", "servidor", "chat"],
        answer: `<p>Es todo el backend: guarda los datos en PostgreSQL, gestiona las cuentas, almacena las fotos y envía los mensajes del chat en tiempo real.</p>`,
      },
    ],
    file: {
      name: "proyectos/trueq.dart",
      lang: "dart",
      link: `${GITHUB}/trueq/blob/main/lib/screens/bottomNavigation/home/widgets/swiper_products.dart`,
      source: `// Fragmento de swiper_products.dart
final int totalWeight = preferredCategories.length *
    (preferredCategories.length + 1) ~/ 2;

for (int i = 0; i < preferredCategories.length; i++) {
  final category = preferredCategories[i];
  final weight = preferredCategories.length - i;
  int count = (_limit * weight / totalWeight).round();
  count = count < 1 ? 1 : count;

  // …pide "count" productos de "category"
}`,
    },
  },
  {
    id: "chicverse",
    group: "Proyectos",
    title: "Chicverse",
    detail: "Web · TFG",
    image: "img/chicverse.png",
    intro: `
      <h1>Chicverse</h1>
      <p>Tienda de moda y red social en una sola web. Es mi TFG, hecho con Laravel, JavaScript y MySQL.</p>
      <ul>
        <li>Los likes de tus publicaciones se convierten en descuentos</li>
        <li>Catálogo con stock por talla, carrito y pedidos</li>
        <li>Panel de administración</li>
      </ul>
      <p><a href="${GITHUB}/ChicverseTFG">Ver Chicverse en GitHub</a></p>`,
    questions: [
      {
        ask: "¿Cómo funcionan los descuentos?",
        words: ["descuent", "like", "funcion", "caduc", "codigo"],
        answer: `<p>Al llegar a ciertos likes, se crea un descuento que dura 30 días. Una tarea diaria borra los caducados: su código está en el archivo de <a href="#chicverse">Chicverse</a>.</p>`,
      },
      {
        ask: "¿Cómo se paga?",
        words: ["pag", "stripe", "tarjeta", "paypal"],
        answer: `<p>Con tarjeta mediante Stripe, con PayPal o contra reembolso. Todo en modo de prueba, porque es un proyecto académico.</p>`,
      },
    ],
    file: {
      name: "proyectos/chicverse.php",
      lang: "php",
      link: `${GITHUB}/ChicverseTFG/blob/main/app/Console/Commands/LimpiarDescuentosExpirados.php`,
      source: `// Fragmento de LimpiarDescuentosExpirados.php
class LimpiarDescuentosExpirados extends Command
{
    protected $signature = 'descuentos:limpiar';

    public function handle()
    {
        $descuentosExpirados = Descuento::where(
            'fecha_expiracion', '<', Carbon::now()
        )->get();

        foreach ($descuentosExpirados as $descuento) {
            $descuento->delete();
        }
    }
}`,
    },
  },
  {
    id: "beaver-siege",
    group: "Proyectos",
    title: "Beaver Siege",
    detail: "Videojuego 2D",
    heart: true,
    intro: `
      <h1>Beaver Siege</h1>
      <p>Juego 2D de supervivencia hecho con Unity 6 y C#. Tienes tres vidas, un arco y enemigos que llegan por oleadas hasta que se acaba el tiempo.</p>
      <p>Al caer, los enemigos dejan corazones que recuperan una vida, pero duran 10 segundos.</p>
      <p><a class="cta" href="https://pabloromancalero.itch.io/beaver-siege">Jugar</a></p>
      <p>Se juega en el navegador, en itch.io. Necesitas un ordenador con teclado.</p>
      <p><a href="${GITHUB}/Beaver-Siege">Ver Beaver Siege en GitHub</a></p>`,
    questions: [
      {
        ask: "¿Cómo cambia la dificultad?",
        words: ["dificult", "oleada", "enemig", "codigo"],
        answer: `<p>Divide el tiempo entre oleadas: en dificultad 1 llegan cada 15 segundos y en dificultad 3, cada 5. El código está en el archivo de <a href="#beaver-siege">Beaver Siege</a>.</p>`,
      },
      {
        ask: "¿Cómo se juega?",
        words: ["jueg", "jugar", "control", "tecla"],
        answer: `<p>Te mueves con WASD o las flechas y disparas con la barra espaciadora. Para disparar tienes que estar quieto, y ahí está la gracia.</p>`,
      },
    ],
    file: {
      name: "proyectos/beaver_siege.cs",
      lang: "csharp",
      link: `${GITHUB}/Beaver-Siege/blob/main/Assets/Scripts/SpawnManager.cs`,
      source: `// Fragmento de SpawnManager.cs
public class SpawnManager : MonoBehaviour
{
    public GameObject enemyPrefab;
    public float spawnInterval = 15f;
    public Transform[] spawnPoints;

    public void InvokeEnemy(int difficulty)
    {
        float newSpawnInterval = spawnInterval / difficulty;
        InvokeRepeating("SpawnEnemy", 5f, newSpawnInterval);
    }

    void SpawnEnemy()
    {
        foreach (Transform spawnPoint in spawnPoints)
        {
            Instantiate(enemyPrefab, spawnPoint.position,
                Quaternion.identity);
        }
    }
}`,
    },
  },
];
