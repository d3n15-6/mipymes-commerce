import { Link } from "wouter";
import { BUSINESS } from "@shared/business";
import PageLayout, { List, Section } from "@/components/PageLayout";

export default function Privacy() {
  return (
    <PageLayout title="Política de Privacidad" subtitle={`Última actualización: ${BUSINESS.updatedAt}`}>
      <p>{BUSINESS.name}, operado por {BUSINESS.operator}, explica aquí qué datos personales guarda al usarse la plataforma, para qué los usa y cómo puedes ejercer tus derechos.</p>

      <Section title="1. Datos que guardamos">
        <List items={[
          <><strong>Cuenta:</strong> nombre y correo electrónico que nos entrega el servicio de inicio de sesión. No guardamos contraseñas.</>,
          <><strong>Compradores:</strong> teléfono, dirección de entrega, historial de pedidos, favoritos, carrito y reseñas.</>,
          <><strong>Vendedores:</strong> datos de la tienda (nombre comercial, descripción, contacto), productos, inventario, formas de pago aceptadas y los clientes que la propia tienda agrega o importa.</>,
          <><strong>Repartidores:</strong> nombre, teléfono, vehículo y el correo con el que fueron invitados.</>,
          <><strong>Pagos:</strong> la forma de pago elegida, si el pedido fue cobrado, con qué forma se cobró y un número de referencia (por ejemplo, de voucher o comprobante). No guardamos números de tarjeta: los cobros con POS o transferencia se hacen fuera de la plataforma.</>,
          <><strong>Datos técnicos:</strong> estadísticas de uso de la página y los datos necesarios para mantener tu sesión.</>,
        ]} />
      </Section>

      <Section title="2. Para qué los usamos">
        <List items={[
          "Crear y administrar tu cuenta.",
          "Procesar pedidos, coordinar entregas y registrar los cobros.",
          "Permitir la comunicación entre compradores, tiendas y repartidores.",
          "Enviarte avisos sobre tus pedidos dentro de la plataforma.",
          "Mejorar la seguridad y el funcionamiento del sitio.",
        ]} />
      </Section>

      <Section title="3. Con quién se comparten">
        <List items={[
          <><strong>La tienda a la que le compras</strong> recibe tu nombre, teléfono, dirección y el detalle del pedido para prepararlo y entregarlo. Cada tienda ve solo sus propios pedidos.</>,
          <><strong>El repartidor asignado</strong> ve la dirección, el teléfono y el monto a cobrar de las entregas que tiene asignadas.</>,
          <><strong>Proveedores técnicos</strong> que alojan y hacen funcionar la plataforma, como el servicio de alojamiento y de inicio de sesión.</>,
          <><strong>Autoridades</strong>, cuando una norma o una orden judicial lo exija.</>,
        ]} />
        <p>No vendemos tus datos personales.</p>
      </Section>

      <Section title="4. Cuánto tiempo los conservamos">
        <p>Mientras tu cuenta esté activa y el tiempo necesario para cumplir obligaciones legales, resolver reclamos y conservar el historial de pedidos de las tiendas. Aplicamos medidas razonables de seguridad, como conexiones cifradas (HTTPS) y acceso limitado por tipo de cuenta, pero ningún sistema es completamente infalible.</p>
      </Section>

      <Section title="5. Tus derechos">
        <p>Puedes pedirnos acceder a tus datos, corregirlos o solicitar la eliminación de tu cuenta, sujeto a lo que debamos conservar por obligación legal o por pedidos ya realizados. Escríbenos a <a className="text-blue-600 underline" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.</p>
      </Section>

      <Section title="6. Cookies">
        <p>Usamos una cookie necesaria para mantener tu sesión iniciada. Si la bloqueas en tu navegador, no podrás iniciar sesión.</p>
      </Section>

      <Section title="7. Cambios en esta política">
        <p>Podemos actualizarla; la versión vigente estará siempre en esta página con su fecha. El uso de la plataforma está regulado además por los <Link href="/terms"><a className="text-blue-600 underline">Términos y Condiciones</a></Link>.</p>
      </Section>

      <Section title="8. Contacto">
        <p>{BUSINESS.email} · {BUSINESS.phone} · {BUSINESS.city}</p>
      </Section>
    </PageLayout>
  );
}
