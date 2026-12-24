import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const sections = [
  {
    title: "1. Información que recopilamos",
    content: (
      <>
        <p>Podemos recopilar los siguientes datos personales cuando usted se registra, navega o realiza transacciones en la plataforma:</p>
        <ul>
          <li><strong>Datos de identificación y contacto:</strong> Nombre y apellido, número de cédula o RUC, correo electrónico, número de teléfono / WhatsApp y dirección de entrega o del comercio.</li>
          <li><strong>Datos de la cuenta:</strong> Nombre de usuario, contraseña (almacenada de forma cifrada) e historial de pedidos o publicaciones.</li>
          <li><strong>Datos de transacción:</strong> Información relacionada con los pagos, facturación y envíos (no almacenamos datos completos de tarjetas de crédito o débito en nuestros servidores; estos son procesados por pasarelas de pago seguras).</li>
          <li><strong>Datos técnicos y de uso:</strong> Dirección IP, tipo de navegador, dispositivo utilizado y cookies necesarias para el funcionamiento del sitio.</li>
        </ul>
      </>
    ),
  },
  {
    title: "2. Finalidad del uso de la información",
    content: (
      <>
        <p>Utilizamos sus datos personales exclusivamente para:</p>
        <ul>
          <li>Gestionar el registro y la administración de cuentas de compradores y vendedores (MIPYMES).</li>
          <li>Procesar, confirmar y coordinar la entrega de pedidos realizados en el marketplace.</li>
          <li>Facilitar la comunicación entre compradores y comercios vendedores.</li>
          <li>Brindar soporte al cliente, atender consultas o reclamos.</li>
          <li>Mejorar la seguridad, el rendimiento y la experiencia de usuario en la plataforma.</li>
          <li>Cumplir con obligaciones legales y fiscales vigentes.</li>
        </ul>
      </>
    ),
  },
  {
    title: "3. Compartición de datos con terceros",
    content: (
      <>
        <p>Solo compartimos su información personal cuando es estrictamente necesario para prestar el servicio:</p>
        <ul>
          <li><strong>Con los comercios vendedores:</strong> Cuando realiza una compra, el vendedor recibe los datos necesarios (nombre, teléfono, dirección) para preparar y entregar su pedido.</li>
          <li><strong>Proveedores de servicios:</strong> Empresas de mensajería/delivery, pasarelas de pago y servicios de alojamiento en la nube (hosting) que operan bajo estrictos acuerdos de confidencialidad.</li>
          <li><strong>Autoridades competentes:</strong> Cuando sea requerido por ley o por orden judicial.</li>
        </ul>
      </>
    ),
  },
  {
    title: "4. Conservación y seguridad de los datos",
    content: <p>Conservamos los datos personales únicamente durante el tiempo necesario para cumplir con los fines descritos en esta política o mientras mantenga una cuenta activa, salvo que la ley exija un período de conservación mayor. Aplicamos medidas técnicas y organizativas razonables (como cifrado de contraseñas y conexiones seguras HTTPS) para proteger su información contra el acceso no autorizado, pérdida, robo o modificación.</p>,
  },
  {
    title: "5. Derechos del usuario",
    content: (
      <>
        <p>Como titular de sus datos, usted tiene derecho a:</p>
        <ul>
          <li><strong>Acceder</strong> a la información personal que tenemos sobre usted.</li>
          <li><strong>Rectificar</strong> o actualizar datos inexactos o incompletos.</li>
          <li><strong>Solicitar la eliminación</strong> de su cuenta y sus datos personales (sujeto a las obligaciones legales de conservación).</li>
        </ul>
        <p>Para ejercer cualquiera de estos derechos, puede contactarnos en cualquier momento a través de los canales indicados al final de este documento.</p>
      </>
    ),
  },
  {
    title: "6. Uso de Cookies",
    content: <p>Utilizamos cookies esenciales para mantener su sesión iniciada, recordar los productos en su carrito de compras y garantizar el correcto funcionamiento de la plataforma. Usted puede configurar su navegador para rechazar cookies, aunque esto podría afectar algunas funcionalidades del sitio.</p>,
  },
  {
    title: "7. Modificaciones a esta política",
    content: <p>Nos reservamos el derecho de actualizar esta Política de Privacidad en cualquier momento para adaptarla a nuevas funcionalidades o cambios legales. La versión vigente estará siempre disponible en esta misma sección con la fecha de su última actualización.</p>,
  },
  {
    title: "8. Contacto",
    content: (
      <>
        <p>Si tiene dudas, consultas o solicitudes sobre el tratamiento de sus datos personales, puede comunicarse con nosotros a través de:</p>
        <ul>
          <li><strong>Correo electrónico:</strong> info@mipymesmarket.com</li>
          <li><strong>Teléfono / WhatsApp:</strong> +595 21 123 456</li>
          <li><strong>Dirección:</strong> Asunción, Paraguay</li>
        </ul>
      </>
    ),
  },
];

export default function Privacy() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <article className="rounded-2xl bg-white p-6 shadow-sm sm:p-10">
          <header className="mb-8 border-b border-slate-200 pb-6">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Política de Privacidad</h1>
            <p className="mt-3 text-sm text-slate-500"><strong>Última actualización:</strong> Diciembre de 2026</p>
          </header>
          <div className="space-y-6 leading-7 text-slate-700 [&_li]:ml-5 [&_li]:list-disc [&_p]:mt-3 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_ul]:mt-3 [&_ul]:space-y-2">
            <p>En <strong>MiPyMEs Market</strong> (operado por <strong>[Nombre de la Empresa o Responsable]</strong>), valoramos y respetamos la privacidad de nuestros usuarios, compradores y comercios adheridos (MIPYMES). Esta Política de Privacidad describe cómo recopilamos, utilizamos, almacenamos y protegemos su información personal al utilizar nuestra plataforma, de acuerdo con la normativa aplicable en la República del Paraguay.</p>
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-xl font-semibold text-slate-900">{section.title}</h2>
                {section.content}
              </section>
            ))}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
