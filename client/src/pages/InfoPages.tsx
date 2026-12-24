import { Link } from "wouter";
import { BUSINESS } from "@shared/business";
import PageLayout, { List, Section } from "@/components/PageLayout";

const A = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href}><a className="text-blue-600 underline">{children}</a></Link>;

export function About() {
  return (
    <PageLayout title="Sobre nosotros">
      <p>{BUSINESS.name} es un marketplace que conecta a las micro, pequeñas y medianas empresas de Paraguay con compradores de todo el país. Cada tienda publica sus productos, gestiona su inventario y sus pedidos, y entrega con sus propios repartidores o con una transportadora.</p>
      <Section title="Cómo funciona">
        <List items={[
          "Eliges productos de una o varias tiendas.",
          "Se crea un pedido por cada tienda.",
          "Pagas al recibir: en efectivo, por transferencia o con tarjeta en el terminal (POS) del repartidor, según lo que acepte cada tienda.",
          "La tienda registra el cobro y tú ves tu pedido como cobrado.",
        ]} />
      </Section>
      <p>¿Tienes un negocio? Mira la <A href="/seller-guide">guía del vendedor</A>.</p>
    </PageLayout>
  );
}

export function Terms() {
  return (
    <PageLayout title="Términos y Condiciones" subtitle={`Última actualización: ${BUSINESS.updatedAt}`}>
      <Section title="1. Qué es la plataforma">
        <p>{BUSINESS.name} es un espacio que conecta a compradores con tiendas. La venta de cada producto se acuerda entre el comprador y la tienda; la plataforma no es la vendedora ni la transportista de los productos.</p>
      </Section>
      <Section title="2. Cuentas">
        <List items={[
          "Para comprar, vender o repartir necesitas una cuenta con datos verdaderos.",
          "Una misma cuenta es de comprador, de vendedor o de repartidor, según su uso. La cuenta de administración no compra ni vende.",
          "Eres responsable de lo que se haga con tu cuenta.",
        ]} />
      </Section>
      <Section title="3. Pedidos y pagos">
        <List items={[
          "Si compras de varias tiendas, se crea un pedido por tienda, cada uno con su propio envío y total.",
          "Los pagos son contra entrega. Cada tienda decide si acepta efectivo, transferencia o POS.",
          "Si al recibir el pedido no puedes pagar como elegiste, la tienda puede cobrarte con otra de las formas que acepte. El cobro queda registrado con la forma realmente usada.",
          "Los precios, el stock y los costos de envío los define cada tienda.",
        ]} />
      </Section>
      <Section title="4. Cancelaciones">
        <p>Puedes cancelar un pedido mientras esté pendiente. Una vez que la tienda lo confirmó, contáctala directamente. La tienda puede cancelar un pedido si no puede cumplirlo.</p>
      </Section>
      <Section title="5. Obligaciones de las tiendas">
        <p>Cada tienda es responsable de la veracidad de sus publicaciones, del stock y los precios, de la entrega, de la atención de reclamos y de cumplir sus obligaciones legales y tributarias, incluida la facturación.</p>
      </Section>
      <Section title="6. Conducta">
        <p>No se permite publicar productos prohibidos, engañar a otros usuarios ni usar la plataforma para actividades ilícitas. Podemos bloquear tiendas o cuentas que incumplan estas reglas.</p>
      </Section>
      <Section title="7. Datos personales">
        <p>El tratamiento de tus datos se explica en la <A href="/privacy">Política de Privacidad</A>.</p>
      </Section>
      <Section title="8. Cambios y contacto">
        <p>Podemos modificar estos términos; la versión vigente estará siempre en esta página. Consultas: {BUSINESS.email}.</p>
      </Section>
    </PageLayout>
  );
}

export function Contact() {
  return (
    <PageLayout title="Contacto">
      <p>Escríbenos y te respondemos lo antes posible.</p>
      <List items={[
        <>Correo: <a className="text-blue-600 underline" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></>,
        <>Teléfono / WhatsApp: <a className="text-blue-600 underline" href={`tel:${BUSINESS.phone.replace(/\s/g, "")}`}>{BUSINESS.phone}</a></>,
        <>Ubicación: {BUSINESS.city}</>,
      ]} />
      <p>Si tu consulta es sobre un pedido, revisa primero su estado en <A href="/orders">Mis órdenes</A>, o consulta las <A href="/faq">preguntas frecuentes</A>.</p>
    </PageLayout>
  );
}

const faq: { q: string; a: string }[] = [
  { q: "¿Cómo compro?", a: "Agrega productos al carrito, pulsa «Continuar con el pedido», completa la dirección y elige cómo vas a pagar." },
  { q: "¿Cómo pago?", a: "Pagas al recibir el pedido, en efectivo, por transferencia o con tarjeta en el terminal POS del repartidor. Cada tienda indica cuáles acepta." },
  { q: "¿Puedo comprar de varias tiendas a la vez?", a: "Sí. Se crea un pedido por cada tienda, con su propio envío, y cada una te lo entrega por separado." },
  { q: "¿Qué pasa si me quedé sin batería o sin wifi cuando llega el repartidor?", a: "Si elegiste POS, no necesitas nada: el repartidor lleva el terminal y cobra con tarjeta. Con efectivo tampoco necesitas conexión. Si no pudieras hacer una transferencia, la tienda puede cobrarte de otra forma." },
  { q: "¿Puedo cancelar un pedido?", a: "Sí, mientras esté pendiente: entra en Mis órdenes y pulsa «Cancelar pedido». Si ya fue confirmado, contacta a la tienda." },
  { q: "¿Cómo veo el estado de mi pedido?", a: "En Mis órdenes, abre el pedido para ver su estado, el pago y el historial." },
  { q: "¿Cómo vendo en la plataforma?", a: "Crea una cuenta de vendedor, completa los datos de tu tienda y publica tus productos. Mira la guía del vendedor." },
];

export function Faq() {
  return (
    <PageLayout title="Preguntas frecuentes">
      {faq.map(item => <Section key={item.q} title={item.q}><p>{item.a}</p></Section>)}
      <p>¿No encuentras tu respuesta? <A href="/contact">Escríbenos</A>.</p>
    </PageLayout>
  );
}

export function SellerGuide() {
  return (
    <PageLayout title="Guía del vendedor" subtitle="De cero a tu primera venta">
      <Section title="1. Crea tu cuenta de vendedor">
        <p>Inicia sesión, elige «Soy vendedor / MiPyME» en <A href="/register">Registrarme</A> y completa los datos de tu negocio.</p>
      </Section>
      <Section title="2. Configura tu tienda">
        <p>En el Panel de Vendedor, pestaña <strong>Tienda</strong>: define el costo de envío, el pedido mínimo y marca las formas de pago que aceptas (efectivo, transferencia y POS). Sin una forma de pago marcada, los clientes no podrán comprarte.</p>
      </Section>
      <Section title="3. Publica tus productos">
        <List items={[
          "Usa «Publicar producto» o importa varios a la vez desde un archivo.",
          "Puedes crear categorías propias en la pestaña Categorías.",
          "Controla el stock y los ajustes en la pestaña Inventario.",
        ]} />
      </Section>
      <Section title="4. Gestiona tus pedidos">
        <p>En Pedidos confirmas cada pedido, lo preparas y registras el cobro con la forma realmente usada. Tus clientes quedan guardados en la pestaña Clientes.</p>
      </Section>
      <Section title="5. Entrega">
        <p>En Delivery puedes invitar a tus repartidores con su correo: al aceptar, ven sus entregas en su portal y registran el cobro al llegar. También puedes usar una transportadora.</p>
      </Section>
      <p>¿Dudas? Visita <A href="/seller-support">soporte para vendedores</A>.</p>
    </PageLayout>
  );
}

export function SellerSupport() {
  return (
    <PageLayout title="Soporte para vendedores">
      <p>Estamos para ayudarte con tu tienda: configuración de pagos, publicación de productos, pedidos y repartidores.</p>
      <List items={[
        <>Correo: <a className="text-blue-600 underline" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></>,
        <>Teléfono / WhatsApp: {BUSINESS.phone}</>,
      ]} />
      <p>Antes de escribirnos, revisa la <A href="/seller-guide">guía del vendedor</A>: responde las dudas más comunes.</p>
    </PageLayout>
  );
}
