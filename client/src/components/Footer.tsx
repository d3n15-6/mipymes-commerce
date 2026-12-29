import { Link } from "wouter";
import { Mail, Phone, MapPin } from "lucide-react";
import { BUSINESS } from "@shared/business";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold mb-4">MiPyMEs Market</h3>
            <p className="text-slate-300 text-sm">
              La plataforma de marketplace que conecta MiPyMEs con compradores en
              toda Paraguay.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/about">
                  <a className="hover:text-white transition">Sobre Nosotros</a>
                </Link>
              </li>
              <li>
                <Link href="/sellers">
                  <a className="hover:text-white transition">Directorio de Tiendas</a>
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <a className="hover:text-white transition">Contacto</a>
                </Link>
              </li>
              <li>
                <Link href="/faq">
                  <a className="hover:text-white transition">Preguntas Frecuentes</a>
                </Link>
              </li>
            </ul>
          </div>

          {/* For Sellers */}
          <div>
            <h4 className="font-semibold mb-4">Para Vendedores</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/register">
                  <a className="hover:text-white transition">Comenzar a Vender</a>
                </Link>
              </li>
              <li>
                <Link href="/seller-guide">
                  <a className="hover:text-white transition">Guía de Vendedor</a>
                </Link>
              </li>
              <li>
                <Link href="/seller-support">
                  <a className="hover:text-white transition">Soporte</a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>{BUSINESS.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>{BUSINESS.email}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                <span>{BUSINESS.city}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
            <div>
              © 2026 MiPyMEs Market. Todos los derechos reservados.
            </div>
            <div className="flex gap-6">
              <Link href="/privacy">
                <a className="hover:text-white transition">Política de Privacidad</a>
              </Link>
              <Link href="/terms">
                <a className="hover:text-white transition">Términos y Condiciones</a>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
